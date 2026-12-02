export interface AuthorReference {
  _id: string;
  name: string;
  email?: string;
}

export interface Book {
  id: string;
  title: string;
  description?: string;
  author?: string | AuthorReference;
}
