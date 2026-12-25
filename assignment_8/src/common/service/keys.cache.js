export const revokeKey = ({ user, id }) => `user::${user}::revoke${id}`;
export const baseRevokeKey = ({ user }) => `user::${user}::revoke`;
export const otpKey = ({ user, event }) => `user::${user}::${event}`;
export const otpKeytrials = ({ user, event }) =>
  `${otpKey({ user, event })}::TrialsWorrng`;
export const userBlocked = ({ user, event }) =>
  `${otpKey({ user, event })}::bloked`;
