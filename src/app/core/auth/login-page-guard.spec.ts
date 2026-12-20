import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LOCAL_STORAGE } from '@shared/browser-tokens';
import { FakeStorage } from '@testing/fake-storage';
import { ACCESS_CODE_STORAGE_KEY } from './access-code-store';
import { loginPageGuard } from './login-page-guard';

describe('loginPageGuard', () => {
  it('should open the login page when no access code is saved', async () => {
    const router = setUp(new FakeStorage());

    await router.navigateByUrl('/login');

    expect(router.url).toBe('/login');
  });

  it('should open the dashboard when an access code is saved', async () => {
    const router = setUp(
      new FakeStorage({ [ACCESS_CODE_STORAGE_KEY]: 'obvious-fake-access-code' }),
    );

    await router.navigateByUrl('/login');

    expect(router.url).toBe('/');
  });
});

function setUp(fakeStorage: FakeStorage): Router {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: 'login', canActivate: [loginPageGuard], children: [] },
        { path: '', children: [] },
      ]),
      { provide: LOCAL_STORAGE, useValue: fakeStorage },
    ],
  });

  return TestBed.inject(Router);
}
