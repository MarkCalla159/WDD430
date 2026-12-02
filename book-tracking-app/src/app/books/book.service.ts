import { Injectable, EventEmitter } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, catchError, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Book } from './book.model';

@Injectable({ providedIn: 'root' })
export class BookService {

  bookSelectedEvent = new EventEmitter<Book>();
  bookListChangedEvent = new Subject<Book[]>();

  private books: Book[] = [];
  errorEvent = new Subject<string>();

  private readonly apiUrl = `${environment.apiUrl}/books`;

  constructor(private http: HttpClient) {}

  getBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(this.apiUrl).pipe(
      tap(books => {
        this.books = books ?? [];
        this.bookListChangedEvent.next(this.books.slice());
      }),
      catchError(error => this.handleError(error, 'No se pudieron cargar los libros.'))
    );
  }

  addBook(book: Omit<Book, 'id'>): Observable<Book> {
    return this.http.post<Book>(this.apiUrl, this.toPayload(book)).pipe(
      tap(createdBook => {
        this.books.push(createdBook);
        this.bookListChangedEvent.next(this.books.slice());
      }),
      catchError(error => this.handleError(error, 'No se pudo crear el libro.'))
    );
  }

  updateBook(book: Book): Observable<Book> {
    return this.http.put<Book>(`${this.apiUrl}/${encodeURIComponent(book.id)}`, this.toPayload(book)).pipe(
      tap(updatedBook => {
        const index = this.books.findIndex(item => item.id === updatedBook.id);
        if (index !== -1) {
          this.books[index] = updatedBook;
          this.bookListChangedEvent.next(this.books.slice());
        }
      }),
      catchError(error => this.handleError(error, 'No se pudo actualizar el libro.'))
    );
  }

  deleteBook(book: Book | string): Observable<void> {
    const id = typeof book === 'string' ? book : book.id;

    return this.http.delete<void>(`${this.apiUrl}/${encodeURIComponent(id)}`).pipe(
      tap(() => {
        this.books = this.books.filter(item => item.id !== id);
        this.bookListChangedEvent.next(this.books.slice());
      }),
      catchError(error => this.handleError(error, 'No se pudo eliminar el libro.'))
    );
  }

  private toPayload(book: Partial<Book>) {
    return {
      title: book.title,
      description: book.description,
      author: typeof book.author === 'string' ? book.author : book.author?._id
    };
  }

  private handleError(error: HttpErrorResponse, message: string): Observable<never> {
    console.error(error);
    this.errorEvent.next(message);
    return throwError(() => error);
  }
}
