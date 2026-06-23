# API Examples - Microlearning App

> **Mục đích:** Cung cấp ví dụ request/response/error cho các API quan trọng để Backend, Frontend và QA thống nhất payload thực tế.  
> **Nguồn:** [API-Contract-GraphQL.md](./API-Contract-GraphQL.md), [GraphQL-Schema-Final.md](../08-backend-implementation/GraphQL-Schema-Final.md).  
> **Phiên bản:** 1.1 | **Ngày cập nhật:** 22/06/2026 | **Tác giả:** Business Analyst

---

## 1. GraphQL Request Envelope

```http
POST /graphql
Content-Type: application/json; charset=utf-8
Accept: application/graphql-response+json, application/json;q=0.9
Cookie: accessToken=<jwt>; refreshToken=<jwt>
X-CSRF-Token: <csrf-token>
```

```json
{
  "operationName": "OperationName",
  "query": "query OperationName($id: ID!) { ... }",
  "variables": {
    "id": "665a1b2c3d4e5f6a7b8c9d0e"
  }
}
```

---

## 2. Auth Examples

### 2.1 Login Success

```json
{
  "operationName": "Login",
  "query": "mutation Login($email: String!, $password: String!) { login(email: $email, password: $password) { accessToken user { _id full_name email roles is_active } } }",
  "variables": {
    "email": "learner@example.com",
    "password": "Test1234"
  }
}
```

```json
{
  "data": {
    "login": {
      "accessToken": "jwt_access_token_for_api_test_or_client_state",
      "user": {
        "_id": "665a00000000000000000001",
        "full_name": "Nguyen Van A",
        "email": "learner@example.com",
        "roles": ["learner"],
        "is_active": true
      }
    }
  }
}
```

Server đồng thời set HttpOnly cookies. Browser production không lưu token vào localStorage/sessionStorage.

### 2.2 Login Locked Account Error

```json
{
  "errors": [
    {
      "message": "Tài khoản đã bị khóa",
      "extensions": {
        "code": "FORBIDDEN",
        "statusCode": 403,
        "requestId": "req_01JLOCK"
      }
    }
  ],
  "data": null
}
```

### 2.3 Forgot Password Safe Response

```json
{
  "operationName": "ForgotPassword",
  "query": "mutation ForgotPassword($email: String!) { forgotPassword(email: $email) { success message } }",
  "variables": {
    "email": "maybe-exists@example.com"
  }
}
```

Response giống nhau dù email có tồn tại hay không:

```json
{
  "data": {
    "forgotPassword": {
      "success": true,
      "message": "Nếu email hợp lệ, hướng dẫn đặt lại mật khẩu sẽ được gửi."
    }
  }
}
```

---

## 3. Catalog & Course Examples

### 3.1 Search Courses

```json
{
  "operationName": "SearchCourses",
  "query": "query SearchCourses($keyword: String!, $pagination: PaginationInput) { searchCourses(keyword: $keyword, pagination: $pagination) { courses { _id title price level category thumbnail_url instructor { _id full_name } } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "keyword": "react",
    "pagination": { "page": 1, "limit": 12 }
  }
}
```

### 3.2 Create Course

```json
{
  "operationName": "CreateCourse",
  "query": "mutation CreateCourse($input: CreateCourseInput!) { createCourse(input: $input) { _id title status price level category } }",
  "variables": {
    "input": {
      "title": "React căn bản cho người mới",
      "description": "Khóa học ngắn giúp người mới hiểu component, props và state.",
      "level": "beginner",
      "category": "technology",
      "price": 0,
      "tags": ["react", "frontend"]
    }
  }
}
```

### 3.3 Publish Course Validation Error

```json
{
  "errors": [
    {
      "message": "Khóa học cần có ít nhất một section và mỗi section phải có bài học",
      "extensions": {
        "code": "BAD_USER_INPUT",
        "statusCode": 400,
        "field": "sections",
        "requestId": "req_01JPUBLISH"
      }
    }
  ],
  "data": null
}
```

---

## 4. Upload & Attach Examples

### 4.1 Upload Thumbnail

```http
POST /api/upload/thumbnail
Content-Type: multipart/form-data
Cookie: accessToken=<jwt>
X-CSRF-Token: <csrf-token>

file=<binary>
```

```json
{
  "success": true,
  "data": {
    "asset_id": "665a00000000000000000901",
    "url": "https://storage.example.com/microlearning/thumbnails/ins-1/react.webp",
    "public_id": "microlearning/thumbnails/ins-1/react"
  },
  "requestId": "req_01JUPLOAD"
}
```

### 4.2 Attach Thumbnail

```json
{
  "operationName": "AttachThumbnail",
  "query": "mutation AttachThumbnail($id: ID!, $input: UpdateCourseInput!) { updateCourse(id: $id, input: $input) { _id thumbnail_url updated_at } }",
  "variables": {
    "id": "665a00000000000000001001",
    "input": {
      "thumbnail_url": "https://storage.example.com/microlearning/thumbnails/ins-1/react.webp"
    }
  }
}
```

### 4.3 Upload Error

```json
{
  "success": false,
  "error": {
    "code": "BAD_USER_INPUT",
    "message": "File không đúng định dạng hoặc vượt quá dung lượng cho phép",
    "field": "file"
  },
  "requestId": "req_01JUPLOADERR"
}
```

---

## 5. Enrollment & Progress Examples

### 5.1 Enroll Free Course

```json
{
  "operationName": "EnrollCourse",
  "query": "mutation EnrollCourse($courseId: ID!) { enrollCourse(courseId: $courseId) { _id status progress_percent course { _id title } } }",
  "variables": {
    "courseId": "665a00000000000000001001"
  }
}
```

### 5.2 Create Payment Session For Paid Course

```json
{
  "operationName": "CreatePaymentSession",
  "query": "mutation CreatePaymentSession($courseId: ID!) { createPaymentSession(courseId: $courseId) { _id amount currency status expires_at course { _id title price } } }",
  "variables": {
    "courseId": "665a00000000000000001002"
  }
}
```

Response:

```json
{
  "data": {
    "createPaymentSession": {
      "_id": "665a00000000000000009001",
      "amount": 199000,
      "currency": "VND",
      "status": "pending",
      "expires_at": "2026-06-23T09:15:00.000Z",
      "course": {
        "_id": "665a00000000000000001002",
        "title": "Node.js GraphQL API",
        "price": 199000
      }
    }
  }
}
```

### 5.3 Confirm Mock Payment

```json
{
  "operationName": "ConfirmPaymentSession",
  "query": "mutation ConfirmPaymentSession($id: ID!) { confirmPaymentSession(id: $id) { session { _id status paid_at } enrollment { _id status progress_percent course { _id title } } } }",
  "variables": {
    "id": "665a00000000000000009001"
  }
}
```

Response:

```json
{
  "data": {
    "confirmPaymentSession": {
      "session": {
        "_id": "665a00000000000000009001",
        "status": "paid",
        "paid_at": "2026-06-23T09:03:21.000Z"
      },
      "enrollment": {
        "_id": "665a00000000000000002002",
        "status": "active",
        "progress_percent": 0,
        "course": {
          "_id": "665a00000000000000001002",
          "title": "Node.js GraphQL API"
        }
      }
    }
  }
}
```

### 5.4 Update Video Position

```json
{
  "operationName": "UpdateVideoPosition",
  "query": "mutation UpdateVideoPosition($enrollmentId: ID!, $lessonId: ID!, $positionSec: Int!) { updateVideoPosition(enrollmentId: $enrollmentId, lessonId: $lessonId, positionSec: $positionSec) { _id last_position_sec is_completed updated_at } }",
  "variables": {
    "enrollmentId": "665a00000000000000002001",
    "lessonId": "665a00000000000000003001",
    "positionSec": 510
  }
}
```

### 5.4 Mark Lesson Complete

```json
{
  "operationName": "MarkLessonComplete",
  "query": "mutation MarkLessonComplete($enrollmentId: ID!, $lessonId: ID!) { markLessonComplete(enrollmentId: $enrollmentId, lessonId: $lessonId) { lessonProgress { _id is_completed completed_at } enrollment { _id status progress_percent completed_at } } }",
  "variables": {
    "enrollmentId": "665a00000000000000002001",
    "lessonId": "665a00000000000000003001"
  }
}
```

---

## 6. Messaging Example

```json
{
  "operationName": "SendMessage",
  "query": "mutation SendMessage($receiverId: ID!, $courseId: ID!, $content: String!) { sendMessage(receiverId: $receiverId, courseId: $courseId, content: $content) { _id content is_read sent_at sender { _id full_name } receiver { _id full_name } } }",
  "variables": {
    "receiverId": "665a00000000000000000002",
    "courseId": "665a00000000000000001001",
    "content": "Em chưa hiểu khác nhau giữa props và state, thầy/cô giải thích thêm giúp em được không?"
  }
}
```

Forbidden example:

```json
{
  "errors": [
    {
      "message": "Bạn không có quyền thực hiện hành động này",
      "extensions": {
        "code": "FORBIDDEN",
        "statusCode": 403,
        "requestId": "req_01JMSG"
      }
    }
  ],
  "data": null
}
```

---

## 7. Support Ticket Example

```json
{
  "operationName": "CreateSupportTicket",
  "query": "mutation CreateSupportTicket($input: CreateSupportTicketInput!) { createSupportTicket(input: $input) { _id subject status priority category created_at } }",
  "variables": {
    "input": {
      "subject": "Không xem được video bài 2",
      "description": "Video bài 2 bị đứng ở giây thứ 10 dù em đã thử refresh trình duyệt.",
      "category": "technical"
    }
  }
}
```

Admin resolve:

```json
{
  "operationName": "ResolveTicket",
  "query": "mutation ResolveTicket($ticketId: ID!) { resolveTicket(ticketId: $ticketId) { _id status resolved_at assigned_to { _id full_name } } }",
  "variables": {
    "ticketId": "665a00000000000000004001"
  }
}
```

---

## 8. Admin & Audit Examples

### 8.1 Update User Role

```json
{
  "operationName": "UpdateUserRole",
  "query": "mutation UpdateUserRole($userId: ID!, $roles: [Role!]!) { updateUserRole(userId: $userId, roles: $roles) { _id full_name roles } }",
  "variables": {
    "userId": "665a00000000000000000003",
    "roles": ["learner", "instructor"]
  }
}
```

### 8.2 Cannot Remove Last Admin

```json
{
  "errors": [
    {
      "message": "Không thể thu hồi admin cuối cùng của hệ thống",
      "extensions": {
        "code": "CONFLICT",
        "statusCode": 409,
        "requestId": "req_01JADMIN"
      }
    }
  ],
  "data": null
}
```

### 8.3 Audit Logs

```json
{
  "operationName": "GetAuditLogs",
  "query": "query GetAuditLogs($filter: AuditLogFilterInput, $pagination: PaginationInput) { getAuditLogs(filter: $filter, pagination: $pagination) { auditLogs { _id action target_type target_id request_id created_at actor { _id full_name } } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "filter": {
      "action": "update_user_role",
      "target_type": "user"
    },
    "pagination": {
      "page": 1,
      "limit": 20
    }
  }
}
```

---

## 9. Notification Examples

```json
{
  "operationName": "GetMyNotifications",
  "query": "query GetMyNotifications($pagination: PaginationInput) { getMyNotifications(pagination: $pagination) { notifications { _id type title body is_read read_at created_at } pagination { total page limit totalPages hasNextPage hasPrevPage } } }",
  "variables": {
    "pagination": { "page": 1, "limit": 20 }
  }
}
```

```json
{
  "operationName": "MarkNotificationRead",
  "query": "mutation MarkNotificationRead($id: ID!) { markNotificationRead(id: $id) { _id is_read read_at } }",
  "variables": {
    "id": "665a00000000000000005001"
  }
}
```

---

## 10. Operational Endpoint Examples

### 10.1 Liveness

```http
GET /health
```

```json
{
  "status": "ok",
  "requestId": "req_01JHEALTH"
}
```

### 10.2 Readiness

```http
GET /ready
```

```json
{
  "status": "ok",
  "components": {
    "database": "ok",
    "storage": "ok",
    "email": "degraded"
  },
  "requestId": "req_01JREADY"
}
```

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
