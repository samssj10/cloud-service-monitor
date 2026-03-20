/**
 * Returns true if the given role is in the allowedRoles array.
 */
export function hasRole(role, allowedRoles) {
  return allowedRoles.includes(role);
}

/**
 * Returns true if an action applies to the given incident status.
 */
export function actionApplies(action, status) {
  return action.appliesTo.includes(status);
}

/**
 * Returns the list of actions available to a role for a given incident status.
 */
export function getAvailableActions(actions, role, status) {
  return actions.filter(
    (action) => hasRole(role, action.roles) && actionApplies(action, status)
  );
}
