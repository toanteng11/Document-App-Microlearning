import { gql } from "@apollo/client";
import { CURRENT_USER_FIELDS } from "../fragments/user";

export const REGISTER_MUTATION = gql`
  ${CURRENT_USER_FIELDS}

  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      user {
        ...CurrentUserFields
      }
      accessToken
    }
  }
`;

export const LOGIN_MUTATION = gql`
  ${CURRENT_USER_FIELDS}

  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      user {
        ...CurrentUserFields
      }
      accessToken
    }
  }
`;

export const LOGOUT_MUTATION = gql`
  mutation Logout {
    logout {
      success
      message
    }
  }
`;

export const REFRESH_TOKEN_MUTATION = gql`
  mutation RefreshToken {
    refreshToken {
      accessToken
    }
  }
`;

export const FORGOT_PASSWORD_MUTATION = gql`
  mutation ForgotPassword($email: String!) {
    forgotPassword(email: $email) {
      success
      message
    }
  }
`;

export const RESET_PASSWORD_MUTATION = gql`
  mutation ResetPassword($token: String!, $newPassword: String!) {
    resetPassword(token: $token, newPassword: $newPassword) {
      success
      message
    }
  }
`;

export const CHANGE_PASSWORD_MUTATION = gql`
  mutation ChangePassword($currentPassword: String!, $newPassword: String!) {
    changePassword(currentPassword: $currentPassword, newPassword: $newPassword) {
      success
      message
    }
  }
`;
