import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { SERVER_URL } from './server-url';

describe('SERVER_URL', () => {
  it('should give the server URL of the build settings', () => {
    const serverUrl = TestBed.inject(SERVER_URL);

    expect(serverUrl).toBe(environment.serverUrl);
  });
});
