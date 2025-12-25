
export interface Experience {
  id: string;
  companyName: string;
  jobTitle: string;
  startDate: string;
  endDate: string;
  description: string;
  bullets?: string[];
}

export interface Education {
  id: string;
  schoolName: string;
  degree: string;
  startDate?: string;
  endDate?: string;
}

export interface CVData {
  firstName: string;
  lastName: string;
  jobTitle: string;
  phone: string;
  email: string;
  cityCountry: string;
  dob?: string;
  address?: string;
  experiences: Experience[];
  education: Education[];
  skills: string;
  additionalNotes?: string;
  keywords?: string;
  profile?: string;
  generatedSkills?: string[];
}

export enum AppStep {
  HOME = 'HOME',
  GENERATING = 'GENERATING',
  EDITOR = 'EDITOR'
}
