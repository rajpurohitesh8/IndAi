export interface Message {
  id?: number;
  role: 'user' | 'model';
  content: string;
  created_at?: string;
}

export interface Chat {
  id: string;
  title: string;
  created_at: string;
}

export type Theme = 'light' | 'dark';
