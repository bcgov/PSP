import { getMockApiLease } from '@/mocks/lease.mock';

import { LeaseFormModel } from './models';

describe('LeaseFormModel', () => {
  it.each([true, false])('round-trips isMonthToMonth = %s through the form model', value => {
    const form = LeaseFormModel.fromApi({ ...getMockApiLease(), isMonthToMonth: value });

    expect(form.isMonthToMonth).toBe(value);
    expect(LeaseFormModel.toApi(form).isMonthToMonth).toBe(value);
  });
});
