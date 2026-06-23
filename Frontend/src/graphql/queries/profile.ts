import { gql } from "@apollo/client";
import { CURRENT_USER_FIELDS } from "../fragments/user";

export const GET_MY_PROFILE_QUERY = gql`
  ${CURRENT_USER_FIELDS}

  query GetMyProfile {
    getMyProfile {
      ...CurrentUserFields
    }
  }
`;
