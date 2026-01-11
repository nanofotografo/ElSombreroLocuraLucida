
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface SessionConfig {
  voiceName: string;
  userName?: string;
}
