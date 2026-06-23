import { gql } from "@apollo/client";
import { CURRENT_USER_FIELDS } from "../fragments/user";

export const UPDATE_MY_PROFILE_MUTATION = gql`
  ${CURRENT_USER_FIELDS}

  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
    updateMyProfile(input: $input) {
      ...CurrentUserFields
    }
  }
`;
