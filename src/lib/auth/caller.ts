/** The signed-in user a request comes from. */
export interface Caller {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
}
