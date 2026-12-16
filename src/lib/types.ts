export type Category = { id: number; slug: string; name_en: string; name_uz: string; name_ru: string; icon?: string | null };
export type Talent = {
  user_id: string; username: string; full_name: string; headline: string | null; about?: string | null; avatar_url: string | null;
  country: string | null; languages: string[]; hourly_rate: number | null; availability: 'available' | 'limited' | 'unavailable';
  rating_avg: number; rating_count: number; completed_count: number; skills?: string[];
};
export type Job = {
  id: string; client_id: string; title: string; description: string; category_id: number; skills: string[];
  pay_type: 'fixed' | 'hourly'; budget_min: number; budget_max: number; currency: string; deadline: string | null;
  experience: 'entry' | 'intermediate' | 'expert'; duration: string | null; is_remote: boolean; location: string | null;
  status: 'draft' | 'open' | 'closed' | 'filled'; applications_count: number; created_at: string;
  client?: { full_name: string; username: string; avatar_url: string | null; country: string | null } | null;
};
export type Application = {
  id: string; job_id: string; freelancer_id: string; cover_letter: string; proposed_amount: number; delivery_days: number;
  status: 'pending' | 'under_review' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn'; created_at: string;
  job?: Pick<Job, 'id' | 'title' | 'currency' | 'status'> | null; freelancer?: Talent | null;
};
export type Service = {
  id: string; seller_id: string; title: string; description: string; category_id: number; cover_url: string | null;
  rating_avg: number; rating_count: number; orders_count: number; price_from: number; delivery_days: number;
  seller?: Pick<Talent, 'full_name' | 'username' | 'avatar_url'> | null;
};
export type Microtask = {
  id: string; client_id: string; title: string; requirements: string; category_id: number; payment: number; currency: string;
  deadline: string; capacity: number; accepted_count: number; status: string; created_at: string;
};
export type Notification = { id: string; kind: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string };
