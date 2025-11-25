import { Injectable } from '@angular/core';
import { INDIAN_STATES_AND_DISTRICTS } from './location.data';

@Injectable({
  providedIn: 'root'
})
export class LocationService {

  getStates(): string[] {
    return Object.keys(INDIAN_STATES_AND_DISTRICTS);
  }

  getDistricts(state: string): string[] {
    return (INDIAN_STATES_AND_DISTRICTS as any)[state] || [];
  }
}
