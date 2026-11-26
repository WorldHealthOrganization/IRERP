import { CommentFormType, commentSchema } from '@/interface/comment.interface';
import { useForm } from '@mantine/form';
import { zodResolver } from '@utils/zodResolver';
import { kebabToSnakeCase } from '@utils/stringUtils';

export default function useCommentForm(options: {
  protocol: ID;
  tab: string;
  field: string;
  thread?: ID;
}) {
  const { protocol, tab, field = '', thread } = options;

  return useForm<CommentFormType>({
    mode: 'controlled',
    initialValues: {
      field_name: field,
      tab: kebabToSnakeCase(tab),
      comment_text: '',
      decision: null,
      protocol,
      thread,
    },
    validate: zodResolver(commentSchema),
  });
}
