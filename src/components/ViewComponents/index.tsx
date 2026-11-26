import { Box } from '@mantine/core';
import dayjs from 'dayjs';
import CurrencyAmountView, {
  CurrencyAmountViewProps,
} from './CurrencyAmountView';
import FileView, { FileViewProps } from './FileView';
import MultiBadgeView, { MultiBadgeViewProps } from './MultiBadgeView';
import RichTextView, { RichTextViewProps } from './RichTextView';
import TextValue, { TextValueProps } from './TextValue';

type ViewComponentType =
  | 'text' // done
  | 'date' // done
  | 'rich-text' // done
  | 'currency-amount'
  | 'multi-badge' // done
  | 'file'
  | 'number' // done
  | 'boolean'; // done

export interface IViewComponentProps extends Record<
  ViewComponentType,
  unknown
> {
  text: TextValueProps;
  number: TextValueProps;
  date: TextValueProps;
  'multi-badge': MultiBadgeViewProps;
  file: FileViewProps;
  'rich-text': RichTextViewProps;
  boolean: TextValueProps & {
    trueValue?: string;
    falseValue?: string;
  };
  'currency-amount': CurrencyAmountViewProps;
}

export type ViewComponentProps<
  T extends ViewComponentType = ViewComponentType,
> = {
  type: T;
} & IViewComponentProps[T];

export default function ViewComponents<
  T extends ViewComponentType = ViewComponentType,
>({ type, ...props }: ViewComponentProps<T>) {
  switch (type) {
    case 'text':
      return <TextValue {...(props as unknown as TextValueProps)} />;
    case 'number': {
      const typedProps = props as unknown as TextValueProps;
      const newValue = (typedProps.value ?? '-').toString();
      const oldValue = (typedProps?.oldValue ?? '-').toString();
      return <TextValue {...typedProps} value={newValue} oldValue={oldValue} />;
    }
    case 'boolean': {
      const propsTyped = props as unknown as TextValueProps & {
        trueValue?: string;
        falseValue?: string;
      };

      const getConvertedValue = (rawValue?: string | boolean) => {
        const apiValue = rawValue ?? propsTyped?.value;
        switch (apiValue) {
          case true:
          case 'true':
            return propsTyped?.trueValue || 'Yes';
          case false:
          case 'false':
            return propsTyped?.falseValue || 'No';
          default:
            return '-';
        }
      };

      return (
        <TextValue
          {...propsTyped}
          value={getConvertedValue()}
          oldValue={getConvertedValue(propsTyped?.oldValue as string | boolean)}
        />
      );
    }
    case 'date': {
      const propsTyped = props as unknown as TextValueProps;
      const dateFormat = import.meta.env.VITE_DATE_FORMAT;
      const newValue = propsTyped.value
        ? dayjs(new Date(propsTyped.value as string)).format(dateFormat)
        : '-';
      const oldValue = propsTyped?.oldValue
        ? dayjs(new Date(propsTyped?.oldValue as string)).format(dateFormat)
        : '-';
      return <TextValue {...propsTyped} value={newValue} oldValue={oldValue} />;
    }
    case 'rich-text':
      return <RichTextView {...(props as unknown as RichTextViewProps)} />;
    case 'currency-amount':
      return <CurrencyAmountView {...(props as CurrencyAmountViewProps)} />;
    case 'multi-badge':
      return <MultiBadgeView {...(props as MultiBadgeViewProps)} />;
    case 'file':
      return <FileView {...(props as FileViewProps)} />;

    default:
      return <Box></Box>;
  }
}
