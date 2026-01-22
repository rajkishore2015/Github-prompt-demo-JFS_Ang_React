import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { UserCreate, UserUpdate } from './user.model';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should list users', () => {
    const mockResponse = [{ id: 1, name: 'A', email: 'a@b.com', age: 1 }];
    service.listUsers().subscribe((users) => {
      expect(users.length).toBe(1);
      expect(users[0].id).toBe(1);
    });

    const req = httpMock.expectOne('http://localhost:8080/users');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create user', () => {
    const payload: UserCreate = { name: 'A', email: 'a@b.com', age: 1 };
    service.createUser(payload).subscribe((user) => {
      expect(user.name).toBe('A');
    });

    const req = httpMock.expectOne('http://localhost:8080/users');
    expect(req.request.method).toBe('POST');
    req.flush({ id: 1, ...payload });
  });

  it('should update user', () => {
    const payload: UserUpdate = { name: 'B', email: 'b@c.com', age: 2 };
    service.updateUser(2, payload).subscribe((user) => {
      expect(user.email).toBe('b@c.com');
    });

    const req = httpMock.expectOne('http://localhost:8080/users/2');
    expect(req.request.method).toBe('PUT');
    req.flush({ id: 2, ...payload });
  });

  it('should delete user', () => {
    service.deleteUser(3).subscribe((result) => {
      expect(result).toBeNull();
    });

    const req = httpMock.expectOne('http://localhost:8080/users/3');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('should get user by id', () => {
    service.getUser(9).subscribe((user) => {
      expect(user.id).toBe(9);
    });

    const req = httpMock.expectOne('http://localhost:8080/users/9');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 9, name: 'Q', email: 'q@x.com', age: 3 });
  });
});
