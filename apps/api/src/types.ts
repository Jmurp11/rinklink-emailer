export interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  organization: string;
  role: string;
}

export interface CampaignResponse {
  success: boolean;
  message: string;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
}
