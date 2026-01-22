import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { User, UserCreate, UserUpdate } from './user.model';
import { UserService } from './user.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App implements OnInit {
  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);

  createForm!: ReturnType<FormBuilder['group']>;
  updateForm!: ReturnType<FormBuilder['group']>;

  constructor(private readonly formBuilder: FormBuilder, private readonly userService: UserService) {
    this.createForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(1)]],
      email: ['', [Validators.required, Validators.email]],
      age: [0, [Validators.required, Validators.min(0)]]
    });

    this.updateForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(1)]],
      email: ['', [Validators.required, Validators.email]],
      age: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.error.set(null);
    this.userService.listUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error) => {
        this.handleError('Failed to load users', error);
      }
    });
  }

  createUser(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const payload = this.createForm.getRawValue() as UserCreate;
    this.loading.set(true);
    this.error.set(null);
    this.userService.createUser(payload).subscribe({
      next: () => {
        this.createForm.reset({ name: '', email: '', age: 0 });
        this.loadUsers();
      },
      error: (error) => {
        this.handleError('Failed to create user', error);
      }
    });
  }

  startEdit(user: User): void {
    this.editingId.set(user.id);
    this.updateForm.reset({
      name: user.name,
      email: user.email,
      age: user.age
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.updateForm.reset({ name: '', email: '', age: 0 });
  }

  updateUser(): void {
    const id = this.editingId();
    if (id === null) {
      return;
    }
    if (this.updateForm.invalid) {
      this.updateForm.markAllAsTouched();
      return;
    }
    const payload = this.updateForm.getRawValue() as UserUpdate;
    this.loading.set(true);
    this.error.set(null);
    this.userService.updateUser(id, payload).subscribe({
      next: () => {
        this.editingId.set(null);
        this.updateForm.reset({ name: '', email: '', age: 0 });
        this.loadUsers();
      },
      error: (error) => {
        this.handleError('Failed to update user', error);
      }
    });
  }

  deleteUser(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.userService.deleteUser(id).subscribe({
      next: () => {
        this.loadUsers();
      },
      error: (error) => {
        this.handleError('Failed to delete user', error);
      }
    });
  }

  trackById(index: number, user: User): number {
    return user.id;
  }

  private handleError(prefix: string, error: unknown): void {
    if (error instanceof HttpErrorResponse) {
      const message = error.error?.message ?? error.message;
      this.error.set(`${prefix}: ${message}`);
    } else {
      this.error.set(`${prefix}: Unexpected error`);
    }
    this.loading.set(false);
  }
}
