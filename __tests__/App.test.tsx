import React from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import App from '../App';

describe('Cougar Tech Repair App', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  it('loads seed Work Orders on first launch, navigates Demo Banner, and switches bottom tabs + Technician', async () => {
    await render(<App />);

    expect(await screen.findByText('Step 1/8')).toBeTruthy();
    expect(screen.getByText(/Jane Doe/)).toBeTruthy();

    // Seed data should be visible after hydration across lanes on Board tab
    expect(await screen.findByText('Ready (0)')).toBeTruthy();
    expect(screen.getByText('In Progress (1)')).toBeTruthy();
    expect(screen.getByText('Contact Owner (1)')).toBeTruthy();
    expect(screen.getByText('Complete (0)')).toBeTruthy();

    // Switch lanes to inspect seeded cards
    await fireEvent.press(screen.getByText('In Progress (1)'));
    expect(screen.getByText('Priya Shah')).toBeTruthy();
    expect(screen.getByText('HP Pavilion 15')).toBeTruthy();

    await fireEvent.press(screen.getByText('Contact Owner (1)'));
    expect(screen.getByText('Tom Nguyen')).toBeTruthy();
    expect(screen.getByText('Dell XPS 13')).toBeTruthy();

    // Bottom navigation tabs & Technician tab switcher
    expect(screen.getByText('+ New Order')).toBeTruthy();
    expect(screen.getByTestId('bottom-tab-board')).toBeTruthy();
    expect(screen.getByTestId('bottom-tab-followups')).toBeTruthy();
    expect(screen.getByTestId('bottom-tab-apple')).toBeTruthy();
    expect(screen.getByTestId('bottom-tab-technician')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('bottom-tab-technician'));
    expect(screen.getByText('Switch Active Technician')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tech-select-sam'));
    expect(screen.getByText('Active Tech: Sam')).toBeTruthy();

    // Return to Board tab
    await fireEvent.press(screen.getByTestId('bottom-tab-board'));
    expect(screen.getByText('Ready (0)')).toBeTruthy();

    // Step navigation
    await fireEvent.press(screen.getByText('Next'));
    expect(screen.getByText('Step 2/8')).toBeTruthy();

    await fireEvent.press(screen.getByText('Prev'));
    expect(screen.getByText('Step 1/8')).toBeTruthy();

    // Collapse & expand
    await fireEvent.press(screen.getByText('Hide'));
    expect(screen.queryByText('Next')).toBeNull();
    await fireEvent.press(screen.getByText('Demo Banner · Step 1/8'));
    expect(screen.getByText('Next')).toBeTruthy();

    // Reset restores step to 1/8 and keeps seed data intact
    await fireEvent.press(screen.getByText('Next'));
    expect(screen.getByText('Step 2/8')).toBeTruthy();
    await fireEvent.press(screen.getByText('Reset'));
    await waitFor(() => {
      expect(screen.getByText('Step 1/8')).toBeTruthy();
    });
    expect(await screen.findByText('In Progress (1)')).toBeTruthy();
    await fireEvent.press(screen.getByText('In Progress (1)'));
    expect(screen.getByText('Priya Shah')).toBeTruthy();
  });

  it('R1: creates a Work Order with missing-contact warning, Under Warranty switch, and persistence', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const firstRender = await render(<App />);
    expect(await screen.findByText('Ready (0)')).toBeTruthy();

    await fireEvent.press(screen.getByText('+ New Order'));
    expect(screen.getByText('New Work Order')).toBeTruthy();

    // Required-field validation when empty
    await fireEvent.press(screen.getByText('Save Order'));
    expect(
      screen.getByText('Customer name, device, and problem description are required.')
    ).toBeTruthy();

    // Fill required fields without phone/email -> triggers missing-contact warning
    await fireEvent.changeText(screen.getByPlaceholderText('e.g. Jane Doe'), 'Jane Doe');
    await fireEvent.changeText(
      screen.getByPlaceholderText('e.g. MacBook Pro 14"'),
      'MacBook Pro 14"'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Describe the issue...'),
      'cracked screen'
    );
    await fireEvent(
      screen.getByRole('switch', { name: 'Under Warranty' }),
      'valueChange',
      true
    );

    await fireEvent.press(screen.getByText('Save Order'));
    expect(alertSpy).toHaveBeenCalledWith(
      'Missing Contact Info',
      'No phone or email entered. Continue only if customer has already left.',
      expect.any(Array)
    );

    // Fill phone & email and save cleanly
    await fireEvent.changeText(
      screen.getByPlaceholderText('(801) 555-0142'),
      '(801) 555-0142'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('jane.doe@example.com'),
      'jane.doe@example.com'
    );
    await fireEvent.press(screen.getByText('Save Order'));

    await waitFor(() => {
      expect(screen.queryByText('New Work Order')).toBeNull();
    });
    expect(screen.getByText('Ready (1)')).toBeTruthy();
    expect(screen.getByText('Jane Doe')).toBeTruthy();
    expect(screen.getByText('MacBook Pro 14"')).toBeTruthy();
    expect(screen.getByText('Under Warranty')).toBeTruthy();

    // Persistence across full unmount & remount
    await firstRender.unmount();
    await render(<App />);
    expect(await screen.findByText('Ready (1)')).toBeTruthy();
    expect(screen.getByText('Jane Doe')).toBeTruthy();
  });

  it('R1: allows saving without contact info when user chooses Save Anyway', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      const saveAnyway = buttons?.find((b) => b.text === 'Save Anyway');
      saveAnyway?.onPress?.();
    });

    await render(<App />);
    expect(await screen.findByText('Ready (0)')).toBeTruthy();

    await fireEvent.press(screen.getByText('+ New Order'));
    await fireEvent.changeText(screen.getByPlaceholderText('e.g. Jane Doe'), 'Walk-in Guest');
    await fireEvent.changeText(screen.getByPlaceholderText('e.g. MacBook Pro 14"'), 'iPad Air');
    await fireEvent.changeText(
      screen.getByPlaceholderText('Describe the issue...'),
      'Battery swollen'
    );
    await fireEvent.press(screen.getByText('Save Order'));

    expect(alertSpy).toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.getByText('Ready (1)')).toBeTruthy();
    });
    expect(screen.getByText('Walk-in Guest')).toBeTruthy();
    expect(screen.getByText('Out of Warranty')).toBeTruthy();
  });

  it('R3/R4: opens Detail, edits fields inline, moves lanes with overdue-complete prompt, and deletes order', async () => {
    await render(<App />);
    expect(await screen.findByText('In Progress (1)')).toBeTruthy();

    // Open Priya Shah detail
    await fireEvent.press(screen.getByText('In Progress (1)'));
    await fireEvent.press(screen.getByText('Priya Shah'));

    expect(screen.getByText('← Back to Board')).toBeTruthy();
    expect(screen.getByText('RAM upgrade to 16 GB')).toBeTruthy();

    // Inline Edit
    await fireEvent.press(screen.getByText('Edit'));
    await fireEvent.changeText(
      screen.getByDisplayValue('RAM upgrade to 16 GB'),
      'RAM upgrade to 32 GB'
    );
    await fireEvent.press(screen.getByText('Save'));

    await waitFor(() => {
      expect(screen.getByText('RAM upgrade to 32 GB')).toBeTruthy();
    });

    // Moving 30h (Amber) order to Complete triggers overdue safeguard prompt
    const completePromptSpy = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_t, _m, buttons) => {
        const skipBtn = buttons?.find((b) => b.text === 'Complete Without Contact');
        skipBtn?.onPress?.();
      });

    await fireEvent.press(screen.getByText('Lane: In Progress ▾'));
    await fireEvent.press(screen.getByText('Complete'));

    expect(completePromptSpy).toHaveBeenCalledWith(
      'Overdue Follow-up',
      expect.stringContaining('24+ hours'),
      expect.any(Array)
    );
    await waitFor(() => {
      expect(screen.getByText('Lane: Complete ▾')).toBeTruthy();
    });

    // Reopen from Complete back to Ready freely
    await fireEvent.press(screen.getByText('Lane: Complete ▾'));
    await fireEvent.press(screen.getByText('Ready'));
    await waitFor(() => {
      expect(screen.getByText('Lane: Ready ▾')).toBeTruthy();
    });

    // Delete with native confirmation
    const deleteSpy = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_t, _m, buttons) => {
        const deleteBtn = buttons?.find((b) => b.text === 'Delete');
        deleteBtn?.onPress?.();
      });

    await fireEvent.press(screen.getByText('Delete Work Order'));
    expect(deleteSpy).toHaveBeenCalledWith(
      'Delete Work Order',
      'Delete this work order?',
      expect.any(Array)
    );

    await waitFor(() => {
      expect(screen.getByText('Ready (0)')).toBeTruthy();
    });
    expect(screen.getByText('In Progress (0)')).toBeTruthy();
  });

  it('R5: appends newest-first Work Log entries attributed to active Technician and persists them', async () => {
    const firstRender = await render(<App />);
    expect(await screen.findByText('In Progress (1)')).toBeTruthy();

    // Switch active Technician to Sam via Technician tab
    await fireEvent.press(screen.getByTestId('bottom-tab-technician'));
    await fireEvent.press(screen.getByTestId('tech-select-sam'));
    await fireEvent.press(screen.getByTestId('bottom-tab-board'));

    await fireEvent.press(screen.getByText('In Progress (1)'));
    await fireEvent.press(screen.getByText('Priya Shah'));

    // Seed log by Alex is visible
    expect(
      screen.getAllByText('Checked current 8 GB stick; ordered 16 GB DDR4 module.')
        .length
    ).toBeGreaterThanOrEqual(1);

    await fireEvent.changeText(
      screen.getByPlaceholderText('Add diagnostic or shift handoff note...'),
      'Installed 16 GB DDR4 stick; running memtest.'
    );
    await fireEvent.press(screen.getByText('Add Note'));

    await waitFor(() => {
      expect(
        screen.getAllByText('Installed 16 GB DDR4 stick; running memtest.')
          .length
      ).toBeGreaterThanOrEqual(1);
    });

    // Verify newest-first ordering (Sam's note appears before Alex's seed note)
    const noteTexts = screen
      .getAllByTestId('work-log-note')
      .map((node) => node.props.children);
    expect(noteTexts).toEqual([
      'Installed 16 GB DDR4 stick; running memtest.',
      'Checked current 8 GB stick; ordered 16 GB DDR4 module.',
    ]);

    // Persistence across remount
    await firstRender.unmount();
    await render(<App />);
    await fireEvent.press(await screen.findByText('In Progress (1)'));
    await fireEvent.press(screen.getByText('Priya Shah'));
    expect(
      screen.getAllByText('Installed 16 GB DDR4 stick; running memtest.')
        .length
    ).toBeGreaterThanOrEqual(1);
  });

  it('R6: shows Green/Amber/Red Follow-up Timers, hides in Complete, resumes on reopen, and resets only on Record Contact', async () => {
    await render(<App />);

    await fireEvent.press(await screen.findByText('In Progress (1)'));
    expect(screen.getByText('30h')).toBeTruthy();

    await fireEvent.press(screen.getByText('Contact Owner (1)'));
    expect(screen.getByText('72h')).toBeTruthy();

    // Open Tom Nguyen -> adding an internal log note must NOT reset the 72h timer
    await fireEvent.press(screen.getByText('Tom Nguyen'));
    expect(screen.getByText('72h')).toBeTruthy();

    await fireEvent.changeText(
      screen.getByPlaceholderText('Add diagnostic or shift handoff note...'),
      'Left voicemail check internal note'
    );
    await fireEvent.press(screen.getByText('Add Note'));
    await waitFor(() => {
      expect(
        screen.getAllByText('Left voicemail check internal note').length
      ).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getByText('72h')).toBeTruthy();

    // 1-tap Record Contact resets timer to 0m and logs "Contacted customer"
    await fireEvent.press(screen.getByText('Record Contact'));
    await waitFor(() => {
      expect(screen.getByText('0m')).toBeTruthy();
    });
    expect(
      screen.getAllByText('Contacted customer').length
    ).toBeGreaterThanOrEqual(1);

    // Back to Board: Priya Shah (30h) -> Complete Without Contact -> hides badge as Done -> Reopen resumes 30h
    await fireEvent.press(screen.getByText('← Back to Board'));
    await fireEvent.press(screen.getByText('In Progress (1)'));
    await fireEvent.press(screen.getByText('Priya Shah'));

    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      const skipBtn = buttons?.find((b) => b.text === 'Complete Without Contact');
      skipBtn?.onPress?.();
    });

    await fireEvent.press(screen.getByText('Lane: In Progress ▾'));
    await fireEvent.press(screen.getByText('Complete'));

    await waitFor(() => {
      expect(screen.getByText('Lane: Complete ▾')).toBeTruthy();
    });
    expect(screen.getByText('Done')).toBeTruthy();
    expect(screen.queryByText('30h')).toBeNull();

    await fireEvent.press(screen.getByText('← Back to Board'));
    await fireEvent.press(screen.getByText('Complete (1)'));
    expect(screen.getByText('Done')).toBeTruthy();

    await fireEvent.press(screen.getByText('Priya Shah'));
    await fireEvent.press(screen.getByText('Lane: Complete ▾'));
    await fireEvent.press(screen.getByText('In Progress'));
    await waitFor(() => {
      expect(screen.getByText('30h')).toBeTruthy();
    });
  });

  it('Bonus #1: pins Latest Handoff card at top of Work Order Detail and updates with newest Log Entry', async () => {
    await render(<App />);

    // Switch active Technician to Sam via Technician tab
    await fireEvent.press(await screen.findByTestId('bottom-tab-technician'));
    await fireEvent.press(screen.getByTestId('tech-select-sam'));
    await fireEvent.press(screen.getByTestId('bottom-tab-board'));

    await fireEvent.press(screen.getByText('In Progress (1)'));
    await fireEvent.press(screen.getByText('Priya Shah'));

    expect(screen.getByText('Latest Handoff')).toBeTruthy();
    expect(screen.getByTestId('latest-handoff-note').props.children).toBe(
      'Checked current 8 GB stick; ordered 16 GB DDR4 module.'
    );
    expect(screen.getByTestId('latest-handoff-tech').props.children).toBe('Alex');

    await fireEvent.changeText(
      screen.getByPlaceholderText('Add diagnostic or shift handoff note...'),
      'Swapped RAM and verified 16 GB in BIOS.'
    );
    await fireEvent.press(screen.getByText('Add Note'));

    await waitFor(() => {
      expect(screen.getByTestId('latest-handoff-note').props.children).toBe(
        'Swapped RAM and verified 16 GB in BIOS.'
      );
    });
    expect(screen.getByTestId('latest-handoff-tech').props.children).toBe('Sam');
  });

  it('Bonus #2: auto-assigns unassigned orders on In Progress, shows card chip, and supports dropdown reassignment', async () => {
    const firstRender = await render(<App />);
    expect(await screen.findByText('In Progress (1)')).toBeTruthy();

    await fireEvent.press(screen.getByText('In Progress (1)'));
    expect(screen.getByText('Tech: Alex')).toBeTruthy();

    await fireEvent.press(screen.getByText('+ New Order'));
    await fireEvent.changeText(screen.getByPlaceholderText('e.g. Jane Doe'), 'Jane Doe');
    await fireEvent.changeText(
      screen.getByPlaceholderText('(801) 555-0142'),
      '(801) 555-0142'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('e.g. MacBook Pro 14"'),
      'MacBook Pro 14"'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Describe the issue...'),
      'cracked screen'
    );
    await fireEvent.press(screen.getByText('Save Order'));

    await waitFor(() => {
      expect(screen.getByText('Ready (1)')).toBeTruthy();
    });

    await fireEvent.press(screen.getByText('Jane Doe'));
    expect(screen.getByText('Assigned: Unassigned ▾')).toBeTruthy();

    await fireEvent.press(screen.getByText('Lane: Ready ▾'));
    await fireEvent.press(screen.getByText('In Progress'));
    await waitFor(() => {
      expect(screen.getByText('Assigned: Alex ▾')).toBeTruthy();
    });

    await fireEvent.press(screen.getByText('Assigned: Alex ▾'));
    await fireEvent.press(screen.getByTestId('assign-tech-morgan'));
    await waitFor(() => {
      expect(screen.getByText('Assigned: Morgan ▾')).toBeTruthy();
    });

    await fireEvent.press(screen.getByText('← Back to Board'));
    await fireEvent.press(screen.getByText('In Progress (2)'));
    expect(screen.getByText('Tech: Morgan')).toBeTruthy();

    await firstRender.unmount();
    await render(<App />);
    await fireEvent.press(await screen.findByText('In Progress (2)'));
    expect(screen.getByText('Tech: Morgan')).toBeTruthy();
  });

  it('Bonus #3: Follow-ups tab sorts active orders most-overdue-first and excludes Complete', async () => {
    await render(<App />);
    expect(await screen.findByText('Ready (0)')).toBeTruthy();

    await fireEvent.press(screen.getByText('+ New Order'));
    await fireEvent.changeText(screen.getByPlaceholderText('e.g. Jane Doe'), 'Jane Doe');
    await fireEvent.changeText(
      screen.getByPlaceholderText('(801) 555-0142'),
      '(801) 555-0142'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('e.g. MacBook Pro 14"'),
      'MacBook Pro 14"'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Describe the issue...'),
      'cracked screen'
    );
    await fireEvent.press(screen.getByText('Save Order'));
    await waitFor(() => {
      expect(screen.getByText('Ready (1)')).toBeTruthy();
    });

    // Switch to Follow-ups bottom tab -> sorted Tom (72h), Priya (30h), Jane (0m)
    await fireEvent.press(screen.getByTestId('bottom-tab-followups'));
    expect(screen.queryByText('Ready (1)')).toBeNull();
    const customerNames = screen
      .getAllByTestId('card-customer-name')
      .map((node) => node.props.children);
    expect(customerNames).toEqual(['Tom Nguyen', 'Priya Shah', 'Jane Doe']);

    // Complete Jane Doe -> excluded from Follow-ups tab
    await fireEvent.press(screen.getByText('Jane Doe'));
    await fireEvent.press(screen.getByText('Lane: Ready ▾'));
    await fireEvent.press(screen.getByText('Complete'));
    await fireEvent.press(screen.getByText('← Back to Board'));

    const activeNames = screen
      .getAllByTestId('card-customer-name')
      .map((node) => node.props.children);
    expect(activeNames).toEqual(['Tom Nguyen', 'Priya Shah']);

    // Switch back to Board tab -> restores 4-lane tabs
    await fireEvent.press(screen.getByTestId('bottom-tab-board'));
    expect(screen.getByText('Complete (1)')).toBeTruthy();
  });

  it('Bonus #4: Escalate to Apple auto-assigns Morgan without changing Lane and populates Apple Queue tab', async () => {
    const firstRender = await render(<App />);
    expect(await screen.findByText('Ready (0)')).toBeTruthy();

    await fireEvent.press(screen.getByText('+ New Order'));
    await fireEvent.changeText(screen.getByPlaceholderText('e.g. Jane Doe'), 'Jane Doe');
    await fireEvent.changeText(
      screen.getByPlaceholderText('(801) 555-0142'),
      '(801) 555-0142'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('e.g. MacBook Pro 14"'),
      'MacBook Pro 14"'
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Describe the issue...'),
      'cracked screen'
    );
    await fireEvent.press(screen.getByText('Save Order'));

    await waitFor(() => {
      expect(screen.getByText('Ready (1)')).toBeTruthy();
    });

    await fireEvent.press(screen.getByText('Jane Doe'));
    await fireEvent.press(screen.getByText('Lane: Ready ▾'));
    await fireEvent.press(screen.getByText('In Progress'));
    await waitFor(() => {
      expect(screen.getByText('Assigned: Alex ▾')).toBeTruthy();
    });

    await fireEvent(
      screen.getByTestId('escalate-apple-switch'),
      'valueChange',
      true
    );
    await waitFor(() => {
      expect(screen.getByText('Assigned: Morgan ▾')).toBeTruthy();
    });
    expect(screen.getByText('Lane: In Progress ▾')).toBeTruthy();

    // Switch to Apple Queue bottom tab -> shows only Jane Doe with Apple badge & persists
    await fireEvent.press(screen.getByText('← Back to Board'));
    await fireEvent.press(screen.getByTestId('bottom-tab-apple'));
    expect(screen.getByText('Jane Doe')).toBeTruthy();
    expect(screen.getByText('Apple')).toBeTruthy();
    expect(screen.queryByText('Priya Shah')).toBeNull();
    expect(screen.queryByText('Tom Nguyen')).toBeNull();

    await firstRender.unmount();
    await render(<App />);
    await fireEvent.press(await screen.findByTestId('bottom-tab-apple'));
    expect(screen.getByText('Jane Doe')).toBeTruthy();

    // Moving escalated order to Complete removes it from Apple Queue tab
    await fireEvent.press(screen.getByText('Jane Doe'));
    await fireEvent.press(screen.getByText('Lane: In Progress ▾'));
    await fireEvent.press(screen.getByText('Complete'));
    await fireEvent.press(screen.getByText('← Back to Board'));
    expect(screen.getByText('No pending Apple escalations')).toBeTruthy();
  });

  it('collapses and expands the 3 Work Order Detail sections (Description & Work Log, Status, Customer Info)', async () => {
    await render(<App />);
    await fireEvent.press(await screen.findByText('In Progress (1)'));
    await fireEvent.press(screen.getByText('Priya Shah'));

    expect(screen.getByText('Description & Work Log')).toBeTruthy();
    expect(screen.getByText('Status')).toBeTruthy();
    expect(screen.getByText('Customer Info')).toBeTruthy();

    // Collapse Description & Work Log
    await fireEvent.press(screen.getByTestId('section-toggle-description'));
    expect(screen.queryByText('Add Note')).toBeNull();
    await fireEvent.press(screen.getByTestId('section-toggle-description'));
    expect(screen.getByText('Add Note')).toBeTruthy();

    // Collapse Status
    await fireEvent.press(screen.getByTestId('section-toggle-status'));
    expect(screen.queryByText('Record Contact')).toBeNull();
    await fireEvent.press(screen.getByTestId('section-toggle-status'));
    expect(screen.getByText('Record Contact')).toBeTruthy();

    // Collapse Customer Info
    await fireEvent.press(screen.getByTestId('section-toggle-customer'));
    expect(screen.queryByText('(801) 555-0118')).toBeNull();
    await fireEvent.press(screen.getByTestId('section-toggle-customer'));
    expect(screen.getByText('(801) 555-0118')).toBeTruthy();
  });
});
