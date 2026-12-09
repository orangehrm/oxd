import {mount} from '@vue/test-utils';
import Spinner from '@orangehrm/oxd/core/components/Loader/Spinner.vue';

describe('Loader > Spinner.vue', () => {
  it('renders OXD Spinner', () => {
    const wrapper = mount(Spinner, {
      props: {},
    });
    expect(wrapper.html()).toMatchSnapshot();
  });

  it('should renders OXD Spinner with container', () => {
    const wrapper = mount(Spinner, {
      props: {withContainer: false},
    });
    expect(wrapper.html()).toMatchSnapshot();
  });
});

describe('Loader > Spinner.vue status region', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('is a status region with the visual spinner hidden from AT', () => {
    const wrapper = mount(Spinner, {props: {}});
    expect(wrapper.attributes('role')).toBe('status');
    expect(wrapper.find('.oxd-loading-spinner').attributes('aria-hidden')).toBe(
      'true',
    );
  });

  it('writes the text after mount so the change is announced', async () => {
    const wrapper = mount(Spinner, {props: {}});
    const text = wrapper.find('.oxd-loading-spinner-text');
    expect(text.text()).toBe('');
    jest.advanceTimersByTime(100);
    await wrapper.vm.$nextTick();
    expect(text.text()).toBe('Loading');
  });

  it('announces a caller-supplied message', async () => {
    const wrapper = mount(Spinner, {props: {label: 'Loading vacancies'}});
    jest.advanceTimersByTime(100);
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.oxd-loading-spinner-text').text()).toBe(
      'Loading vacancies',
    );
  });

  it('cancels the pending write when unmounted first', () => {
    const wrapper = mount(Spinner, {props: {}});
    expect(jest.getTimerCount()).toBe(1);
    wrapper.unmount();
    expect(jest.getTimerCount()).toBe(0);
  });
});
