import { GraphQLError, Kind, type SelectionNode, type SelectionSetNode, type ValidationRule } from "graphql";

function getSelectionDepth(selectionSet: SelectionSetNode | undefined, currentDepth: number): number {
  if (!selectionSet) {
    return currentDepth;
  }

  return selectionSet.selections.reduce((maxDepth, selection: SelectionNode) => {
    if (selection.kind === Kind.FIELD) {
      return Math.max(maxDepth, getSelectionDepth(selection.selectionSet, currentDepth + 1));
    }

    if (selection.kind === Kind.INLINE_FRAGMENT || selection.kind === Kind.FRAGMENT_SPREAD) {
      return Math.max(maxDepth, currentDepth + 1);
    }

    return maxDepth;
  }, currentDepth);
}

export function createDepthLimitRule(maxDepth: number): ValidationRule {
  return (context) => ({
    OperationDefinition(node) {
      const depth = getSelectionDepth(node.selectionSet, 0);

      if (depth > maxDepth) {
        context.reportError(
          new GraphQLError("GraphQL query is too deep.", {
            nodes: [node],
            extensions: {
              code: "QUERY_TOO_COMPLEX",
              statusCode: 400,
              domainCode: "GRAPHQL_DEPTH_LIMIT",
              maxDepth,
              depth
            }
          })
        );
      }
    }
  });
}
