export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
}

export interface AuthSession {
  user: AuthUser;
  token: string;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface RegistrationInput extends Credentials {
  name: string;
}
