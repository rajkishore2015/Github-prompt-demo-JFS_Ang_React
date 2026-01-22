import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { App } from './app';
import { UserService } from './user.service';

describe('App', () => {
  const userServiceMock = {
    listUsers: jasmine.createSpy('listUsers').and.returnValue(of([])),
    createUser: jasmine.createSpy('createUser').and.returnValue(of({ id: 1, name: 'A', email: 'a@b.com', age: 1 })),
    updateUser: jasmine.createSpy('updateUser').and.returnValue(of({ id: 1, name: 'B', email: 'b@c.com', age: 2 })),
    deleteUser: jasmine.createSpy('deleteUser').and.returnValue(of(void 0))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: UserService, useValue: userServiceMock }]
    }).compileComponents();

    userServiceMock.listUsers.calls.reset();
    userServiceMock.createUser.calls.reset();
    userServiceMock.updateUser.calls.reset();
    userServiceMock.deleteUser.calls.reset();
    userServiceMock.listUsers.and.returnValue(of([]));
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('UserApp');
  });

  it('should call createUser on submit', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    spyOn(component, 'loadUsers').and.callThrough();
    component.createForm.setValue({ name: 'Jane', email: 'jane@x.com', age: 22 });
    component.createUser();
    expect(userServiceMock.createUser).toHaveBeenCalled();
    expect(component.loadUsers).toHaveBeenCalled();
  });

  it('should not create user when form invalid', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.createForm.setValue({ name: '', email: 'bad', age: -1 });
    component.createUser();
    expect(userServiceMock.createUser).not.toHaveBeenCalled();
  });

  it('should call updateUser when editing', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    spyOn(component, 'loadUsers').and.callThrough();
    component.startEdit({ id: 1, name: 'A', email: 'a@b.com', age: 1 });
    component.updateForm.setValue({ name: 'B', email: 'b@c.com', age: 2 });
    component.updateUser();
    expect(userServiceMock.updateUser).toHaveBeenCalled();
    expect(component.loadUsers).toHaveBeenCalled();
    expect(component.editingId()).toBeNull();
  });

  it('should not update when not editing', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.updateUser();
    expect(userServiceMock.updateUser).not.toHaveBeenCalled();
  });

  it('should not update when form invalid', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.startEdit({ id: 2, name: 'A', email: 'a@b.com', age: 1 });
    component.updateForm.setValue({ name: '', email: 'bad', age: -1 });
    component.updateUser();
    expect(userServiceMock.updateUser).not.toHaveBeenCalled();
  });

  it('should set error on failed load', () => {
    userServiceMock.listUsers.and.returnValue(throwError(() => new Error('fail')));
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.loadUsers();
    expect(component['error']()).toContain('Failed to load users');
  });

  it('should call deleteUser', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    spyOn(component, 'loadUsers').and.callThrough();
    component.deleteUser(3);
    expect(userServiceMock.deleteUser).toHaveBeenCalledWith(3);
    expect(component.loadUsers).toHaveBeenCalled();
  });

  it('should track by id', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    const id = component.trackById(0, { id: 11, name: 'X', email: 'x@y.com', age: 1 });
    expect(id).toBe(11);
  });

  it('should load users successfully', () => {
    userServiceMock.listUsers.and.returnValue(
      of([{ id: 4, name: 'Load', email: 'load@x.com', age: 2 }])
    );
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.loadUsers();
    expect(component.users().length).toBe(1);
  });

  it('should run ngOnInit and load users', () => {
    userServiceMock.listUsers.and.returnValue(of([]));
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.ngOnInit();
    expect(userServiceMock.listUsers).toHaveBeenCalled();
  });

  it('should set error on failed delete', () => {
    userServiceMock.deleteUser.and.returnValue(throwError(() => new Error('nope')));
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.deleteUser(5);
    expect(component['error']()).toContain('Failed to delete user');
  });

  it('should set error on failed create', () => {
    userServiceMock.createUser.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 400, statusText: 'Bad Request', error: { message: 'Invalid' } }))
    );
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.createForm.setValue({ name: 'Jane', email: 'jane@x.com', age: 22 });
    component.createUser();
    expect(component['error']()).toContain('Failed to create user');
  });

  it('should fall back to error message for http errors', () => {
    userServiceMock.createUser.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 500, statusText: 'Server Error' }))
    );
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.createForm.setValue({ name: 'Jane', email: 'jane@x.com', age: 22 });
    component.createUser();
    expect(component['error']()).toContain('Failed to create user');
  });

  it('should handle update errors', () => {
    userServiceMock.updateUser.and.returnValue(throwError(() => new Error('fail')));
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.startEdit({ id: 7, name: 'A', email: 'a@b.com', age: 1 });
    component.updateForm.setValue({ name: 'B', email: 'b@c.com', age: 2 });
    component.updateUser();
    expect(component['error']()).toContain('Failed to update user');
  });

  it('should cancel edit', () => {
    const fixture = TestBed.createComponent(App);
    const component = fixture.componentInstance;
    component.startEdit({ id: 9, name: 'A', email: 'a@b.com', age: 1 });
    component.cancelEdit();
    expect(component.editingId()).toBeNull();
  });
});
