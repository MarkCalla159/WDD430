import { Component, OnInit, OnDestroy } from '@angular/core';
import { Book } from '../book.model';
import { BookService } from '../book.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-book-list',
  standalone: false,
  templateUrl: './book-list.component.html'
})
export class BookListComponent implements OnInit, OnDestroy {

  books: Book[] = [];
  subscription = new Subscription();
  errorMessage = '';

  constructor(private bookService: BookService) {}

  ngOnInit(): void {
    this.subscription.add(
      this.bookService.bookListChangedEvent.subscribe(books => this.books = books)
    );

    this.subscription.add(
      this.bookService.errorEvent.subscribe(message => this.errorMessage = message)
    );

    this.subscription.add(this.bookService.getBooks().subscribe());
  }

  deleteBook(book: Book): void {
    this.subscription.add(this.bookService.deleteBook(book).subscribe());
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
