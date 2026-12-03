/** Claims carried by the access token. `sub` is the user's id. */
export interface JwtPayload {
  sub: string;
  email: string;
}
