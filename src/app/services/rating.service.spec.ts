import { TestBed } from '@angular/core/testing';

import type { Rating } from '../models/rating.model';

import { RatingService } from './rating.service';

describe('RatingService', () => {
  let service: RatingService;

  const rating = (value: Rating['value']): Rating => ({
    id: 'r1',
    from_profile_id: 'a',
    to_profile_id: 'b',
    value,
    created_at: '',
    updated_at: '',
  });

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RatingService);
    vi.spyOn(service, 'create').mockImplementation(async (_from, _to, value) => rating(value));
    vi.spyOn(service, 'update').mockImplementation(async (_id, value) => rating(value));
    vi.spyOn(service, 'remove').mockResolvedValue();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('vote: no rating yet → create', async () => {
    vi.spyOn(service, 'getMyRating').mockResolvedValue(null);
    const result = await service.vote('a', 'b', 1);
    expect(service.create).toHaveBeenCalledWith('a', 'b', 1);
    expect(result?.value).toBe(1);
  });

  it('vote: + then − → update', async () => {
    vi.spyOn(service, 'getMyRating').mockResolvedValue(rating(1));
    const result = await service.vote('a', 'b', -1);
    expect(service.update).toHaveBeenCalledWith('r1', -1);
    expect(result?.value).toBe(-1);
  });

  it('vote: − then + → update', async () => {
    vi.spyOn(service, 'getMyRating').mockResolvedValue(rating(-1));
    const result = await service.vote('a', 'b', 1);
    expect(service.update).toHaveBeenCalledWith('r1', 1);
    expect(result?.value).toBe(1);
  });

  it('vote: same value again → remove', async () => {
    vi.spyOn(service, 'getMyRating').mockResolvedValue(rating(1));
    const result = await service.vote('a', 'b', 1);
    expect(service.remove).toHaveBeenCalledWith('r1');
    expect(service.create).not.toHaveBeenCalled();
    expect(service.update).not.toHaveBeenCalled();
    expect(result).toBeNull();
  });
});
