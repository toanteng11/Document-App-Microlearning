import { GraphQLError, Kind, type SelectionNode, type SelectionSetNode, type ValidationRule } from "graphql";

function estimateSelectionCost(selectionSet: SelectionSetNode | undefined): number {
  if (!selectionSet) {
    return 0;
  }

  return selectionSet.selections.reduce((total, selection: SelectionNode) => {
    if (selection.kind === Kind.FIELD) {
      const childCost = estimateSelectionCost(selection.selectionSet);
      return total + 1 + (selection.selectionSet ? 2 : 0) + childCost;
    }

    if (selection.kind === Kind.INLINE_FRAGMENT) {
      return total + 1 + estimateSelectionCost(selection.selectionSet);
    }

    return total + 1;
  }, 0);
}

export function createComplexityLimitRule(maxComplexity: number): ValidationRule {
  return (context) => ({
    OperationDefinition(node) {
      const complexity = estimateSelectionCost(node.selectionSet);

      if (complexity > maxComplexity) {
        context.reportError(
          new GraphQLError("GraphQL query is too complex.", {
            nodes: [node],
            extensions: {
              code: "QUERY_TOO_COMPLEX",
              statusCode: 400,
              domainCode: "GRAPHQL_COMPLEXITY_LIMIT",
              maxComplexity,
              complexity
            }
          })
        );
      }
    }
  });
}
