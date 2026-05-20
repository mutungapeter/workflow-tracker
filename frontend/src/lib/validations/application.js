import { z } from 'zod'

export const applicationSchema = z.object({
  applicant_name: z
    .string()
    .min(2, 'Applicant name must be at least 2 characters'),
  applicant_email: z
    .string()
    .email('Please enter a valid email address'),
  company_name: z
    .string()
    .min(2, 'Company name must be at least 2 characters'),
  application_type: z
    .string()
    .min(1, 'Please select an application type'),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters'),
})

export const reviewerDecisionSchema = z.object({
  decision: z.string().min(1, 'Please select a decision'),
  comment: z.string().optional(),
}).superRefine((data, ctx) => {
  const requiresComment = ['Rejected', 'Need More Information']
  if (requiresComment.includes(data.decision) && !data.comment?.trim()) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'A comment is required for this decision',
      path: ['comment'],
    })
  }
})