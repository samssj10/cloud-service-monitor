import { describe, it, expect } from 'vitest';
import { hasRole, actionApplies, getAvailableActions } from '../utils/roleUtils.js';
import { dashboardConfig } from '../config/dashboardConfig.js';

describe('hasRole', () => {
  it('returns true when role is in the list', () => {
    expect(hasRole('Admin', ['Admin', 'Operator'])).toBe(true);
    expect(hasRole('Operator', ['Admin', 'Operator'])).toBe(true);
    expect(hasRole('Viewer', ['Admin', 'Operator', 'Viewer'])).toBe(true);
  });

  it('returns false when role is not in the list', () => {
    expect(hasRole('Viewer', ['Admin', 'Operator'])).toBe(false);
    expect(hasRole('Admin', [])).toBe(false);
    expect(hasRole('Unknown', ['Admin', 'Operator'])).toBe(false);
  });
});

describe('actionApplies', () => {
  it('returns true when status is in appliesTo', () => {
    const action = { appliesTo: ['Open', 'Acknowledged'] };
    expect(actionApplies(action, 'Open')).toBe(true);
    expect(actionApplies(action, 'Acknowledged')).toBe(true);
  });

  it('returns false when status is not in appliesTo', () => {
    const action = { appliesTo: ['Open'] };
    expect(actionApplies(action, 'Acknowledged')).toBe(false);
    expect(actionApplies(action, 'Resolved')).toBe(false);
  });
});

describe('getAvailableActions', () => {
  const actions = dashboardConfig.actions;

  it('filters by role AND status both', () => {
    // Admin + Open: both acknowledge and resolve apply
    const result = getAvailableActions(actions, 'Admin', 'Open');
    const ids = result.map((a) => a.id);
    expect(ids).toContain('acknowledge');
    expect(ids).toContain('resolve');
  });

  it('Viewer gets no actions (not in any action.roles)', () => {
    const result = getAvailableActions(actions, 'Viewer', 'Open');
    expect(result).toHaveLength(0);
  });

  it('Admin gets acknowledge for Open incident', () => {
    const result = getAvailableActions(actions, 'Admin', 'Open');
    const ids = result.map((a) => a.id);
    expect(ids).toContain('acknowledge');
  });

  it('Admin gets resolve for Open incident', () => {
    const result = getAvailableActions(actions, 'Admin', 'Open');
    const ids = result.map((a) => a.id);
    expect(ids).toContain('resolve');
  });

  it('Admin gets resolve for Acknowledged incident', () => {
    const result = getAvailableActions(actions, 'Admin', 'Acknowledged');
    const ids = result.map((a) => a.id);
    expect(ids).toContain('resolve');
  });

  it('Admin does NOT get acknowledge for Acknowledged incident', () => {
    const result = getAvailableActions(actions, 'Admin', 'Acknowledged');
    const ids = result.map((a) => a.id);
    expect(ids).not.toContain('acknowledge');
  });

  it('Admin gets NO actions for Resolved incident', () => {
    const result = getAvailableActions(actions, 'Admin', 'Resolved');
    expect(result).toHaveLength(0);
  });

  it('Operator gets acknowledge for Open incident', () => {
    const result = getAvailableActions(actions, 'Operator', 'Open');
    const ids = result.map((a) => a.id);
    expect(ids).toContain('acknowledge');
  });

  it('Operator gets resolve for Open and Acknowledged incidents', () => {
    const openResult = getAvailableActions(actions, 'Operator', 'Open');
    const ackResult = getAvailableActions(actions, 'Operator', 'Acknowledged');
    expect(openResult.map((a) => a.id)).toContain('resolve');
    expect(ackResult.map((a) => a.id)).toContain('resolve');
  });

  it('Operator gets NO actions for Resolved incident', () => {
    const result = getAvailableActions(actions, 'Operator', 'Resolved');
    expect(result).toHaveLength(0);
  });
});
