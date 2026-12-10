import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock';

jest.mock('@react-native-async-storage/async-storage', () => mockAsyncStorage);
jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);

const mockTabTestIds: Record<string, string> = {
  board: 'bottom-tab-board',
  followups: 'bottom-tab-followups',
  apple: 'bottom-tab-apple',
  technician: 'bottom-tab-technician',
};

jest.mock('@expo/ui/swift-ui', () => {
  const mockReact = require('react');
  const mockRN = require('react-native');

  const Host = ({ children }: { children: React.ReactNode }) =>
    mockReact.createElement(mockRN.View, null, children);
  const RNHostView = ({ children }: { children: React.ReactNode }) =>
    mockReact.createElement(mockRN.View, null, children);
  const Tab = ({ children }: { children: React.ReactNode }) =>
    mockReact.createElement(mockReact.Fragment, null, children);
  const TabView = Object.assign(
    ({
      selection,
      onSelectionChange,
      children,
    }: {
      selection?: string;
      onSelectionChange?: (val: string) => void;
      children: React.ReactElement | React.ReactElement[];
    }) => {
      const items = mockReact.Children.toArray(children) as React.ReactElement<{
        value: string;
        label?: string;
        children: React.ReactNode;
      }>[];
      const activeItem =
        items.find((item) => item.props.value === selection) ?? items[0];

      return mockReact.createElement(
        mockRN.View,
        null,
        mockReact.createElement(mockRN.View, null, activeItem?.props.children),
        mockReact.createElement(
          mockRN.View,
          null,
          items.map((item) =>
            mockReact.createElement(
              mockRN.Pressable,
              {
                key: item.props.value,
                testID: mockTabTestIds[item.props.value],
                accessibilityRole: 'button',
                onPress: () => onSelectionChange?.(item.props.value),
              },
              mockReact.createElement(
                mockRN.Text,
                null,
                item.props.label ?? item.props.value
              )
            )
          )
        )
      );
    },
    { Tab }
  );

  return { Host, RNHostView, TabView };
});

jest.mock('@expo/ui/swift-ui/modifiers', () => ({
  tabViewStyle: (config: unknown) => config,
}));
