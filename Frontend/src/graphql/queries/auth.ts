import { gql } from "@apollo/client";
import { CURRENT_USER_FIELDS } from "../fragments/user";

export const ME_QUERY = gql`
  ${CURRENT_USER_FIELDS}

  query Me {
    me {
      ...CurrentUserFields
    }
  }
`;
