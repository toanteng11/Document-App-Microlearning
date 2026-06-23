import { gql } from "@apollo/client";

export const CURRENT_USER_FIELDS = gql`
  fragment CurrentUserFields on User {
    _id
    full_name
    email
    avatar_url
    roles
    bio
    is_active
    created_at
    updated_at
  }
`;
