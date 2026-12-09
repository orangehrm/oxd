import {config, mount} from '@vue/test-utils';
import AutocompleteInput from '@orangehrm/oxd/core/components/Input/Autocomplete/AutocompleteInput.vue';
import AutocompleteTextInput from '@orangehrm/oxd/core/components/Input/Autocomplete/AutocompleteTextInput.vue';
import AutocompleteOption from '@orangehrm/oxd/core/components/Input/Autocomplete/AutocompleteOption.vue';

config.global.mocks = {
  $t: (text: string) => text,
};

const options = [
  {
    id: 1,
    label: 'HR Admin',
  },
  {
    id: 2,
    label: 'ESS User',
  },
  {
    id: 3,
    label: 'Supervisor',
  },
];

const disabledOptions = [
  {
    id: 1,
    label: 'HR Admin',
    _disabled: true,
  },
  {
    id: 2,
    label: 'ESS User',
  },
  {
    id: 3,
    label: 'Supervisor',
  },
];

const syncFunction = function() {
  return options;
};

const syncFunctionWithSelectedOptions = function(
  searchTerm: string,
  selectedOptions: any,
) {
  // Test function that can access both searchTerm and selectedOptions
  // Filter options to exclude already selected ones for testing
  const filtered = options.filter(option => {
    if (Array.isArray(selectedOptions)) {
      return !selectedOptions.some(selected => selected.id === option.id);
    } else if (selectedOptions) {
      return selectedOptions.id !== option.id;
    }
    return true;
  });

  // Apply search filter if provided
  if (searchTerm) {
    const filter = new RegExp(searchTerm, 'i');
    return filtered.filter(option => option.label.match(filter));
  }
  return filtered;
};

const syncDisabledOptionFunction = function() {
  return disabledOptions;
};

const manyOptionsFunction = function() {
  return [
    {id: 1, label: 'Option 1'},
    {id: 2, label: 'Option 2'},
    {id: 3, label: 'Option 3'},
    {id: 4, label: 'Option 4'},
    {id: 5, label: 'Option 5'},
    {id: 6, label: 'Option 6'},
    {id: 7, label: 'Option 7'},
    {id: 8, label: 'Option 8'},
  ];
};

const delayFunction = function(time: number) {
  return new Promise(reslove =>
    setTimeout(() => {
      reslove(true);
    }, time),
  );
};

describe('AutocompleteInput.vue', () => {
  it('renders OXD Autocomplete Input', () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
      },
    });
    expect(wrapper.html()).toMatchSnapshot();
  });

  it('on Focus it should add class "oxd-autocomplete-text--focus"', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {createOptions: syncFunction, readonly: false, disabled: false},
    });
    wrapper.find('[data-test="autocompleteSelect"]').trigger('focus');
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.oxd-autocomplete-text-input--focus').exists()).toBe(
      true,
    );
  });

  it('on Blur it should add class "oxd-autocomplete-text--active"', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {createOptions: syncFunction, readonly: false, disabled: false},
    });
    wrapper.find('[data-test="autocompleteSelect"]').trigger('blur');
    await wrapper.vm.$nextTick();
    expect(wrapper.find('.oxd-autocomplete-text-input--active').exists()).toBe(
      true,
    );
  });

  it('on Clear  it will empty AutoComplete', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
        modelValue: {
          id: 1,
          label: 'HR Admin',
        },
      },
    });
    wrapper.find('[data-test="autocompleteSelectClearIcon"]').trigger('click');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:modelValue')).toEqual([[null]]);
  });

  it('on pagedown', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
      },
    });
    const input = wrapper.find('input');
    input.setValue('test');
    expect(input.element.selectionEnd).toBe(0);
    await input.trigger('keyup', {key: 'PageDown'});
    expect(input.element.selectionEnd).toBe(4);
  });

  it('on pageup', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
      },
    });
    const input = wrapper.find('input');
    input.setValue('test');
    expect(input.element.selectionEnd).toBe(0);
    await input.trigger('keyup', {key: 'PageUp'});
    expect(input.element.selectionEnd).toBe(0);
  });

  it('should load the options when input is changed', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'hr';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.dropdownOpen).toEqual(true);
    expect(wrapper.vm.loading).toEqual(true);
    await delayFunction(2000);
    expect(wrapper.vm.searchTerm).toEqual(searchTerm);
    expect(wrapper.vm.loading).toEqual(false);
    expect(wrapper.vm.options.length).toEqual(3);
  });

  it('should able to select one option', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'hr';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.dropdownOpen).toEqual(true);
    expect(wrapper.vm.loading).toEqual(true);
    await delayFunction(2000);
    const nodes = wrapper.findAllComponents(AutocompleteOption);
    await nodes[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')).toEqual([
      [
        {
          id: 1,
          label: 'HR Admin',
          _selected: false,
        },
      ],
    ]);
  });

  it('should able to select multiple  option', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
        multiple: true,
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'hr';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.dropdownOpen).toEqual(true);
    expect(wrapper.vm.loading).toEqual(true);
    await delayFunction(2000);
    const nodes = wrapper.findAllComponents(AutocompleteOption);
    await nodes[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')).toEqual([
      [
        [
          {
            id: 1,
            label: 'HR Admin',
            _selected: false,
          },
        ],
      ],
    ]);
  });

  it('cannot click on disabled option', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncDisabledOptionFunction,
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'hr';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.dropdownOpen).toEqual(true);
    expect(wrapper.vm.loading).toEqual(true);
    await delayFunction(2000);
    const nodes = wrapper.findAllComponents(AutocompleteOption);
    await nodes[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')).toBeFalsy();
  });

  it('should able to remove selected chip in multi select mode', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncDisabledOptionFunction,
        multiple: true,
        modelValue: [
          {
            id: 1,
            label: 'HR Admin',
          },
        ],
      },
    });

    const cancelButton = wrapper.find("[data-test='removeIcon']");
    await cancelButton.trigger('click');
    expect(wrapper.emitted()).toHaveProperty('update:modelValue');
    expect(wrapper.emitted('update:modelValue')).toEqual([[[]]]);
  });
  it('should not able to remove selected chip when readonly mode and  multi select mode', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncDisabledOptionFunction,
        multiple: true,
        readonly: true,
        modelValue: [
          {
            id: 1,
            label: 'HR Admin',
          },
        ],
      },
    });

    const cancelButton = wrapper.find("[data-test='removeIcon']");
    await cancelButton.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeFalsy();
  });
  it('should not able to remove selected chip when disabled mode and  multi select mode', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncDisabledOptionFunction,
        multiple: true,
        disabled: true,
        modelValue: [
          {
            id: 1,
            label: 'HR Admin',
          },
        ],
      },
    });

    const cancelButton = wrapper.find("[data-test='removeIcon']");
    await cancelButton.trigger('click');
    expect(wrapper.emitted('update:modelValue')).toBeFalsy();
  });

  it('should clear selected option when single autocomplete is emptied', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
        modelValue: {
          id: 1,
          label: 'HR Admin',
        },
      },
    });
    wrapper.find('input').setValue('');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:modelValue')).toEqual([[null]]);
  });

  it('should not clear selected option when multi autocomplete is emptied', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
        modelValue: [
          {
            id: 1,
            label: 'HR Admin',
          },
        ],
        multiple: true,
      },
    });
    wrapper.find('input').setValue('');
    await wrapper.vm.$nextTick();
    expect(wrapper.emitted('update:modelValue')).toBeFalsy();
  });

  it('should limit computed options to maximum of 5 items', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: manyOptionsFunction,
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'option';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.dropdownOpen).toEqual(true);
    expect(wrapper.vm.loading).toEqual(true);
    await delayFunction(2000);

    // Verify that only 5 options are displayed even though 8 were returned
    expect(wrapper.vm.computedOptions.length).toEqual(5);
    expect(wrapper.vm.computedOptions[0].label).toEqual('Option 1');
    expect(wrapper.vm.computedOptions[4].label).toEqual('Option 5');
    expect(wrapper.vm.computedOptions[5]).toBeUndefined();

    // Verify that the dropdown shows only 5 options
    const optionNodes = wrapper.findAllComponents(AutocompleteOption);
    expect(optionNodes.length).toEqual(5);
  });

  it('should pass selected options as second parameter to createOptions function', async () => {
    const mockCreateOptions = jest.fn(() => options);

    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: mockCreateOptions,
        modelValue: {
          id: 1,
          label: 'HR Admin',
        },
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'test';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    await delayFunction(500);

    // Verify createOptions was called with both searchTerm and selectedOptions
    expect(mockCreateOptions).toHaveBeenCalledWith(searchTerm, {
      id: 1,
      label: 'HR Admin',
    });
  });

  it('should pass selected options array in multiple mode as second parameter to createOptions function', async () => {
    const mockCreateOptions = jest.fn(() => options);

    const selectedOptions = [
      {id: 1, label: 'HR Admin'},
      {id: 2, label: 'ESS User'},
    ];

    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: mockCreateOptions,
        modelValue: selectedOptions,
        multiple: true,
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'test';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    await delayFunction(500);

    // Verify createOptions was called with both searchTerm and selectedOptions array
    expect(mockCreateOptions).toHaveBeenCalledWith(searchTerm, selectedOptions);
  });

  it('should work with createOptions functions that ignore the second parameter (backward compatibility)', async () => {
    // This test uses the original syncFunction that only accepts searchTerm
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
        modelValue: {
          id: 1,
          label: 'HR Admin',
        },
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'hr';
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.dropdownOpen).toEqual(true);
    expect(wrapper.vm.loading).toEqual(true);
    await delayFunction(500);
    expect(wrapper.vm.searchTerm).toEqual(searchTerm);
    expect(wrapper.vm.loading).toEqual(false);
    expect(wrapper.vm.options.length).toEqual(3);

    // Verify that the option works as before
    const nodes = wrapper.findAllComponents(AutocompleteOption);
    await nodes[0].trigger('mousedown');
    expect(wrapper.emitted('update:modelValue')).toBeTruthy();
  });

  it('should allow createOptions function to filter based on selected options', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunctionWithSelectedOptions,
        modelValue: [{id: 1, label: 'HR Admin'}],
        multiple: true,
      },
    });

    const input = wrapper.findComponent(AutocompleteTextInput).find('input');
    const searchTerm = 'e'; // Use a non-empty search term to trigger the search
    const event = new Event('input', {
      bubbles: true,
      cancelable: true,
    });
    input.element.value = searchTerm;
    input.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();
    await delayFunction(500);

    // The function should filter out the selected HR Admin and then apply search filter
    // 'e' matches 'ESS User' and 'Employee' from the unselected options
    expect(wrapper.vm.options.length).toEqual(2);
    expect(wrapper.vm.options).toEqual([
      {id: 2, label: 'ESS User'},
      {id: 3, label: 'Supervisor'},
    ]);

    // And verify computedOptions shows these options
    expect(wrapper.vm.computedOptions.length).toEqual(2);
  });
});

describe('AutocompleteInput.vue combobox semantics', () => {
  const openWith = async (wrapper: ReturnType<typeof mount>, pointer = -1) => {
    await wrapper.setData({
      dropdownOpen: true,
      loading: false,
      searchTerm: 'e',
      options,
      pointer,
    });
  };

  it('exposes the input as a collapsed combobox while closed', () => {
    const wrapper = mount(AutocompleteInput, {
      props: {createOptions: syncFunction},
    });
    const input = wrapper.find('input');
    expect(input.attributes('role')).toBe('combobox');
    expect(input.attributes('aria-autocomplete')).toBe('list');
    expect(input.attributes('aria-haspopup')).toBe('listbox');
    expect(input.attributes('aria-expanded')).toBe('false');
    // no dangling references to a listbox that is not rendered
    expect(input.attributes('aria-controls')).toBeUndefined();
    expect(input.attributes('aria-activedescendant')).toBeUndefined();
  });

  it('points aria-controls at the rendered listbox when open', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {createOptions: syncFunction},
    });
    await openWith(wrapper);
    const input = wrapper.find('input');
    const listbox = wrapper.find('[role="listbox"]');
    expect(input.attributes('aria-expanded')).toBe('true');
    expect(listbox.attributes('id')).toBeTruthy();
    expect(input.attributes('aria-controls')).toBe(listbox.attributes('id'));
    expect(input.attributes('aria-activedescendant')).toBeUndefined();
  });

  it('follows the highlighted option with aria-activedescendant', async () => {
    const wrapper = mount(AutocompleteInput, {
      props: {createOptions: syncFunction},
    });
    await openWith(wrapper);
    await wrapper.find('input').trigger('keydown', {key: 'ArrowDown'});
    await wrapper.find('input').trigger('keydown', {key: 'ArrowDown'});

    const opts = wrapper.findAll('[role="option"]');
    const ids = opts.map(o => o.attributes('id'));
    expect(new Set(ids).size).toBe(options.length);
    expect(wrapper.find('input').attributes('aria-activedescendant')).toBe(
      ids[1],
    );
    expect(opts.map(o => o.attributes('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ]);
  });

  it('gives each instance its own listbox id', async () => {
    const a = mount(AutocompleteInput, {props: {createOptions: syncFunction}});
    const b = mount(AutocompleteInput, {props: {createOptions: syncFunction}});
    await openWith(a);
    await openWith(b);
    expect(a.find('[role="listbox"]').attributes('id')).not.toBe(
      b.find('[role="listbox"]').attributes('id'),
    );
  });

  it('keeps id and aria attributes from the field on the input', () => {
    const wrapper = mount(AutocompleteInput, {
      props: {createOptions: syncFunction},
      attrs: {id: 'field-1', 'aria-describedby': 'hint-1'},
    });
    const input = wrapper.find('input');
    expect(input.attributes('id')).toBe('field-1');
    expect(input.attributes('aria-describedby')).toBe('hint-1');
  });

  it('names the clear button', () => {
    const wrapper = mount(AutocompleteInput, {
      props: {
        createOptions: syncFunction,
        modelValue: {id: 1, label: 'HR Admin'},
      },
    });
    expect(
      wrapper
        .find('[data-test="autocompleteSelectClearIcon"]')
        .attributes('aria-label'),
    ).toBe('Clear');
  });
});

describe('AutocompleteTextInput.vue without popupRole', () => {
  it('claims no combobox semantics unless a caller opts in', () => {
    const wrapper = mount(AutocompleteTextInput, {props: {}});
    const input = wrapper.find('input');
    expect(input.attributes('role')).toBeUndefined();
    expect(input.attributes('aria-expanded')).toBeUndefined();
    expect(input.attributes('aria-haspopup')).toBeUndefined();
  });
});
