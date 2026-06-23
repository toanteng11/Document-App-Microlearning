# Sequence Diagram - Microlearning App

> **Mục đích:** Mô tả luồng tương tác tuần tự giữa Frontend, GraphQL/REST API, service layer, MongoDB, storage, notification và audit cho các nghiệp vụ quan trọng.  
> **Nguồn:** [API-Contract-GraphQL.md](./API-Contract-GraphQL.md), [User-Flow.md](../03-user-flows/User-Flow.md), [Resolver-Service-Contract.md](../08-backend-implementation/Resolver-Service-Contract.md).  
> **Phiên bản:** 1.1 | **Ngày cập nhật:** 22/06/2026 | **Tác giả:** Business Analyst

---

## 1. Thành Phần Tham Gia

| Thành phần | Vai trò |
|---|---|
| `Client` | React frontend/Apollo client |
| `GQL API` | GraphQL endpoint `POST /graphql` |
| `REST API` | REST upload endpoint `/api/upload/*` |
| `Auth` | Auth middleware/context/guard |
| `Service` | Business service/resolver service layer |
| `DB` | MongoDB collections |
| `Storage` | Cloud/local storage provider |
| `Notif` | Notification service |
| `Audit` | Audit service |
| `Email` | Email provider/service |

---

## 2. SD-01 - Register Account

```mermaid
sequenceDiagram
    actor Guest
    participant Client
    participant GQL as GQL API
    participant Service as AuthService
    participant DB

    Guest->>Client: Submit register form
    Client->>Client: Validate full_name/email/password
    Client->>GQL: mutation register(input)
    GQL->>Service: register(input, context)
    Service->>DB: Find user by normalized email

    alt Email exists
        Service-->>GQL: Throw CONFLICT(field=email)
        GQL-->>Client: GraphQL error + requestId
        Client-->>Guest: Show field error
    else Email available
        Service->>Service: Hash password
        Service->>DB: Create user roles=["learner"], is_active=true
        Service->>DB: Create refresh_tokens hash
        Service-->>GQL: AuthPayload(user, accessToken)
        GQL-->>Client: Set HttpOnly auth cookies + payload
        Client-->>Guest: Redirect by role or next URL
    end
```

---

## 3. SD-02 - Login, Refresh Token & Logout

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant GQL as GQL API
    participant Service as AuthService
    participant DB

    User->>Client: Submit login form
    Client->>GQL: mutation login(email, password)
    GQL->>Service: login(email, password)
    Service->>DB: Load user by email with password_hash

    alt Wrong credential
        Service-->>GQL: Throw UNAUTHENTICATED
        GQL-->>Client: Safe generic error
    else User inactive
        Service-->>GQL: Throw FORBIDDEN/ACCOUNT_LOCKED
        GQL-->>Client: Locked account message
    else Valid login
        Service->>DB: Store refresh token hash
        Service-->>GQL: AuthPayload(user, accessToken)
        GQL-->>Client: Set HttpOnly accessToken + refreshToken cookies
        Client-->>User: Redirect dashboard by role
    end

    Client->>GQL: mutation refreshToken (cookie included)
    GQL->>Service: refreshToken(context)
    Service->>DB: Validate refresh token hash/expiry/revoked_at
    Service->>DB: Rotate or keep token by policy
    GQL-->>Client: Set new accessToken cookie + RefreshTokenPayload

    User->>Client: Click logout
    Client->>GQL: mutation logout
    GQL->>Service: logout(context)
    Service->>DB: Set current refresh token revoked_at
    GQL-->>Client: Clear auth cookies
```

---

## 4. SD-03 - Forgot & Reset Password

```mermaid
sequenceDiagram
    actor Guest
    participant Client
    participant GQL as GQL API
    participant Service as AuthService
    participant DB
    participant Email
    participant Audit

    Guest->>Client: Submit forgot password email
    Client->>GQL: mutation forgotPassword(email)
    GQL->>Service: forgotPassword(email, context)
    Service->>DB: Find active user by normalized email

    alt User exists and active
        Service->>DB: Create password_reset_tokens(token_hash, expires_at)
        Service->>Email: Send reset link with raw token
        Service->>Audit: Write security log without raw token
    else User missing/inactive
        Service->>Audit: Optional security log
    end

    Service-->>GQL: SuccessResponse(safe message)
    GQL-->>Client: Same response for all cases

    Guest->>Client: Open reset link and submit new password
    Client->>GQL: mutation resetPassword(token, newPassword)
    GQL->>Service: resetPassword(token, newPassword)
    Service->>DB: Find token_hash, check expires_at/used_at

    alt Token invalid/expired/used
        Service-->>GQL: Throw BAD_USER_INPUT
        GQL-->>Client: Invalid link message
    else Token valid
        Service->>DB: Update users.password_hash
        Service->>DB: Set reset token used_at
        Service->>DB: Revoke all refresh_tokens for user
        Service->>Audit: Write security log
        GQL-->>Client: SuccessResponse
    end
```

---

## 5. SD-04 - Upload Asset & Attach To Entity

```mermaid
sequenceDiagram
    actor Instructor
    participant Client
    participant REST as REST API
    participant Auth
    participant Storage
    participant DB
    participant GQL as GQL API
    participant Service as CourseLessonService

    Instructor->>Client: Select thumbnail/video file
    Client->>Client: Validate type/size before upload
    Client->>REST: POST /api/upload/thumbnail or /video
    REST->>Auth: Validate auth + instructor role
    REST->>REST: Validate MIME, extension, magic bytes, size
    REST->>Storage: Upload file
    Storage-->>REST: url, public_id, bytes
    REST->>DB: Create upload_assets(status=uploaded, expires_at)
    REST-->>Client: { asset_id, url, public_id, requestId }

    Client->>GQL: mutation updateCourse/updateLesson with uploaded URL
    GQL->>Service: Update entity and attach asset
    Service->>DB: Check owner and entity rule
    Service->>DB: Update course/lesson URL field
    Service->>DB: Set upload_assets status=attached, attached_to
    GQL-->>Client: Updated entity
```

---

## 6. SD-05 - Instructor Publish Course

```mermaid
sequenceDiagram
    actor Instructor
    participant Client
    participant GQL as GQL API
    participant Auth
    participant Service as CourseService
    participant DB
    participant Notif
    participant Audit

    Instructor->>Client: Click Publish
    Client->>GQL: mutation publishCourse(id)
    GQL->>Auth: requireAuth + requireRole(instructor)
    GQL->>Service: publishCourse(courseId, actor)
    Service->>DB: Load course, sections, lesson counts

    alt Not owner
        Service-->>GQL: Throw FORBIDDEN
    else Missing section or empty section
        Service-->>GQL: Throw BAD_USER_INPUT(field=sections/lessons)
    else Valid content
        Service->>DB: Set status=published, recompute counters
        Service->>Audit: Write publish audit if production policy requires
        Service->>Notif: Notify instructor publish success
        GQL-->>Client: Course(status=published)
    end
```

---

## 7. SD-06 - Learner Enroll Course & Mock Paid Checkout

```mermaid
sequenceDiagram
    actor Learner
    participant Client
    participant GQL as GQL API
    participant Auth
    participant Enroll as EnrollmentService
    participant Payment as PaymentSessionService
    participant DB
    participant Notif

    Learner->>Client: Click Enroll on course detail
    Client->>Client: Check course price from detail state

    alt Course price > 0
        Client->>GQL: mutation createPaymentSession(courseId)
        GQL->>Auth: requireRole(learner)
        GQL->>Payment: createPaymentSession(courseId, learner)
        Payment->>DB: Load course and existing enrollment
        Payment->>DB: Create payment_sessions(status=pending, amount=course.price, expires_at)
        GQL-->>Client: PaymentSession
        Client->>Client: Show amount + countdown
        Client->>GQL: mutation confirmPaymentSession(sessionId)
        GQL->>Payment: confirmPaymentSession(sessionId, learner)
        Payment->>DB: Mark session paid
        Payment->>DB: Create enrollment(status=active, progress=0)
        Payment->>Notif: Notify enrollment success
        GQL-->>Client: PaymentResult(enrollment)
    else Course free
        Client->>GQL: mutation enrollCourse(courseId)
        GQL->>Auth: requireRole(learner)
        GQL->>Enroll: enrollCourse(courseId, actor)
        Enroll->>DB: Load course and existing enrollment
        alt Course not published
            Enroll-->>GQL: Throw BAD_USER_INPUT/NOT_FOUND
        else Actor owns course
            Enroll-->>GQL: Throw FORBIDDEN
        else Enrollment active/completed exists
            Enroll-->>GQL: Throw CONFLICT
        else Cancelled enrollment exists
            Enroll->>DB: Reactivate enrollment, reset progress, delete old lesson_progress
            Enroll->>Notif: Notify enrollment success
            GQL-->>Client: Enrollment(status=active)
        else First enrollment
            Enroll->>DB: Create enrollment(status=active, progress=0)
            Enroll->>DB: Increment course enrollment_count
            Enroll->>Notif: Notify enrollment success
            GQL-->>Client: Enrollment(status=active)
        end
    end
```

---

## 8. SD-07 - Learn Video & Update Progress

```mermaid
sequenceDiagram
    actor Learner
    participant Client
    participant GQL as GQL API
    participant Auth
    participant Service as ProgressService
    participant DB
    participant Notif

    Learner->>Client: Open video lesson
    Client->>GQL: query getLessonById(id) + getLessonProgress(enrollmentId, lessonId)
    GQL->>Auth: requireAuth
    GQL->>Service: Validate enrolled/owner/free preview rule
    Service->>DB: Load lesson and progress
    GQL-->>Client: Lesson + last_position_sec
    Client-->>Learner: Play video from saved position

    loop Every 10 seconds
        Client->>GQL: mutation updateVideoPosition(enrollmentId, lessonId, positionSec)
        GQL->>Service: Validate owner + video lesson
        Service->>DB: Upsert lesson_progress(last_position_sec)
        GQL-->>Client: LessonProgressItem
    end

    Learner->>Client: Click Mark Complete after watched threshold
    Client->>GQL: mutation markLessonComplete(enrollmentId, lessonId)
    GQL->>Service: Validate owner, lesson in course, video watched >=80%
    Service->>DB: Upsert lesson_progress(is_completed=true)
    Service->>DB: Recalculate enrollment.progress_percent

    alt Course completed
        Service->>DB: Set enrollment status=completed, completed_at
        Service->>Notif: Notify course_complete
    end

    GQL-->>Client: LessonProgressResult
```

---

## 9. SD-08 - Messaging

```mermaid
sequenceDiagram
    actor Sender
    actor Receiver
    participant Client
    participant GQL as GQL API
    participant Service as MessageService
    participant DB
    participant Notif

    Sender->>Client: Send message in course context
    Client->>GQL: mutation sendMessage(receiverId, courseId, content)
    GQL->>Service: sendMessage(receiverId, courseId, content, actor)
    Service->>DB: Validate learner enrollment or instructor course ownership

    alt Invalid course relationship
        Service-->>GQL: Throw FORBIDDEN
        GQL-->>Client: Permission error
    else Valid participant
        Service->>DB: Create message(is_read=false, moderation_status=visible)
        Service->>Notif: Create notification for receiver
        GQL-->>Client: Message
        Receiver->>Client: Open conversation
        Client->>GQL: mutation markMessageRead(messageId)
        GQL->>Service: Receiver-only check
        Service->>DB: Set is_read=true, read_at=now
    end
```

---

## 10. SD-09 - Support Ticket Lifecycle

```mermaid
sequenceDiagram
    actor User
    actor Admin
    participant Client
    participant GQL as GQL API
    participant Service as TicketService
    participant DB
    participant Notif
    participant Audit

    User->>Client: Submit support ticket
    Client->>GQL: mutation createSupportTicket(input)
    GQL->>Service: createSupportTicket(input, actor)
    Service->>DB: Create ticket(status=open, priority=medium)
    Service->>Notif: Notify admins/support
    GQL-->>Client: SupportTicket

    Admin->>Client: Open ticket queue
    Client->>GQL: query getAllTickets(filter, pagination)
    GQL-->>Client: SupportTicketListResult

    Admin->>Client: Assign ticket
    Client->>GQL: mutation assignTicket(ticketId, assignedTo)
    GQL->>Service: assignTicket(ticketId, assignedTo, admin)
    Service->>DB: Set assigned_to, status=in_progress
    Service->>Audit: Write assign_ticket
    Service->>Notif: Notify ticket creator

    Admin->>Client: Resolve ticket
    Client->>GQL: mutation resolveTicket(ticketId)
    GQL->>Service: resolveTicket(ticketId, admin)
    Service->>DB: Set status=resolved, resolved_at
    Service->>Audit: Write resolve_ticket
    Service->>Notif: Notify ticket creator

    Admin->>Client: Close resolved ticket
    Client->>GQL: mutation closeTicket(ticketId)
    Service->>DB: Set status=closed
    Service->>Audit: Write close_ticket
```

---

## 11. SD-10 - Admin Role/Lock Account & Audit

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant GQL as GQL API
    participant Auth
    participant Service as UserService
    participant DB
    participant Audit
    participant Notif

    Admin->>Client: Update user role or active status
    Client->>GQL: mutation updateUserRole / toggleUserActive
    GQL->>Auth: requireRole(admin)
    GQL->>Service: Execute admin mutation
    Service->>DB: Load target user and current admin count

    alt Would remove last admin
        Service-->>GQL: Throw CONFLICT
    else Admin self-lock attempt
        Service-->>GQL: Throw CONFLICT
    else Valid admin action
        Service->>DB: Update roles or is_active
        opt User locked
            Service->>DB: Revoke all refresh_tokens for target user
        end
        Service->>Audit: Write audit action + metadata + requestId
        Service->>Notif: Notify target user
        GQL-->>Client: Updated User
    end
```

---

## 12. Tổng Hợp Sequence Diagram

| Mã | Tên luồng | Phase | Actor chính | API chính |
|---|---|---|---|---|
| SD-01 | Register Account | MVP | Guest | `register` |
| SD-02 | Login, Refresh Token & Logout | MVP | User | `login`, `refreshToken`, `logout` |
| SD-03 | Forgot & Reset Password | MVP | Guest | `forgotPassword`, `resetPassword` |
| SD-04 | Upload Asset & Attach | MVP | Instructor/Auth user | REST upload + `updateCourse/updateLesson/updateMyProfile` |
| SD-05 | Publish Course | MVP | Instructor | `publishCourse` |
| SD-06 | Enroll Course | MVP | Learner | `enrollCourse` |
| SD-07 | Learn Video & Update Progress | MVP | Learner | `getLessonById`, `updateVideoPosition`, `markLessonComplete` |
| SD-08 | Messaging | MVP | Learner/Instructor | `sendMessage`, `markMessageRead` |
| SD-09 | Support Ticket Lifecycle | MVP | User/Admin | ticket mutations |
| SD-10 | Admin Role/Lock & Audit | MVP | Admin | `updateUserRole`, `toggleUserActive` |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
