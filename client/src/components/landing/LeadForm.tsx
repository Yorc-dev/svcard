import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { Send, CheckCircle } from 'lucide-react'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { useCreateApplicationMutation } from '@/store/slices/applications'

const LeadForm = () => {
	const { t } = useTranslation()
	const { toast } = useToast()
	const [createApplication] = useCreateApplicationMutation()
	const [isSubmitted, setIsSubmitted] = useState(false)
	const [isLoading, setIsLoading] = useState(false)
	const [errors, setErrors] = useState<Record<string, string>>({})
	const [formData, setFormData] = useState({
		first_name: '',
		last_name: '',
		email: '',
		phone_number: '',
		organization_name: '',
	})

	const leadSchema = z.object({
		first_name: z
			.string()
			.trim()
			.min(2, t('leadForm.errors.firstName.required'))
			.max(100, t('leadForm.errors.firstName.max')),
		last_name: z
			.string()
			.trim()
			.min(2, t('leadForm.errors.lastName.required'))
			.max(100, t('leadForm.errors.lastName.max')),
		email: z
			.string()
			.trim()
			.email(t('leadForm.errors.email.required'))
			.max(255, t('leadForm.errors.email.max')),
		phone_number: z
			.string()
			.trim()
			.min(10, t('leadForm.errors.phone.required'))
			.max(20, t('leadForm.errors.phone.max')),
		organization_name: z
			.string()
			.trim()
			.max(200, t('leadForm.errors.organization_name.max'))
			.optional(),
	})

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target
		setFormData(prev => ({ ...prev, [name]: value }))
		if (errors[name]) {
			setErrors(prev => ({ ...prev, [name]: '' }))
		}
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		setIsLoading(true)
		setErrors({})

		const result = leadSchema.safeParse(formData)

		if (!result.success) {
			const fieldErrors: Record<string, string> = {}
			result.error.errors.forEach(err => {
				if (err.path[0]) {
					fieldErrors[err.path[0]] = err.message
				}
			})
			setErrors(fieldErrors)
			setIsLoading(false)
			return
		}

		try {
			await createApplication({
				first_name: result.data.first_name,
				last_name: result.data.last_name,
				organization_name: result.data.organization_name || '',
				phone_number: result.data.phone_number,
				email: result.data.email,
			}).unwrap()

			setIsSubmitted(true)

			toast({
				title: t('leadForm.success.title'),
				description: t('leadForm.success.description'),
			})
		} catch {
			toast({
				title: t('leadForm.errors.error'),
				description: t('leadForm.errors.applicationSendError'),
				variant: 'destructive',
			})
		} finally {
			setIsLoading(false)
		}
	}

	if (isSubmitted) {
		return (
			<section id='apply' className='relative py-24 overflow-hidden'>
				<div className='absolute inset-0 mesh-gradient-form' />
				<div className='absolute inset-0 pattern-overlay opacity-50' />

				<div className='container relative mx-auto px-4'>
					<div className='max-w-lg mx-auto text-center'>
						<div className='w-24 h-24 rounded-full glass-card-dark flex items-center justify-center mx-auto mb-8 animate-scale-in shadow-2xl'>
							<CheckCircle className='h-12 w-12 text-primary-foreground' />
						</div>
						<h2 className='text-4xl font-bold text-primary-foreground mb-4'>
							{t('leadForm.success.title')}
						</h2>
						<p className='text-primary-foreground/80 text-lg max-w-md mx-auto'>
							{t('leadForm.success.description')}
						</p>
					</div>
				</div>
			</section>
		)
	}

	return (
		<section id='apply' className='relative py-24 overflow-hidden'>
			<div className='absolute inset-0 mesh-gradient-form' />
			<div className='absolute inset-0 pattern-overlay opacity-50' />

			<div className='absolute top-0 right-0 w-[400px] h-[400px] bg-primary-foreground/5 rounded-full blur-[100px]' />
			<div className='absolute bottom-0 left-0 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[80px]' />

			<div className='container relative mx-auto px-4'>
				<div className='max-w-xl mx-auto'>
					<div className='text-center mb-12'>
						<h2 className='text-3xl md:text-4xl font-bold text-primary-foreground mb-4'>
							{t('leadForm.title')}
						</h2>
						<p className='text-primary-foreground/80 text-lg'>
							{t('leadForm.subtitle')}
						</p>
					</div>

					<form
						onSubmit={handleSubmit}
						className='glass-card-dark rounded-3xl p-8 shadow-2xl'
					>
						<div className='space-y-5'>
							<div className='space-y-2'>
								<Label htmlFor='first_name' className='text-foreground'>
									{t('leadForm.fields.firstName')}{' '}
									<span className='text-accent'>
										{t('leadForm.requiredMark')}
									</span>
								</Label>
								<Input
									id='first_name'
									name='first_name'
									placeholder={t('leadForm.fields.firstNamePlaceholder')}
									value={formData.first_name}
									onChange={handleChange}
									className={errors.first_name ? 'border-destructive' : ''}
								/>
								{errors.first_name && (
									<p className='text-sm text-destructive'>{errors.first_name}</p>
								)}
							</div>

							<div className='space-y-2'>
								<Label htmlFor='last_name' className='text-foreground'>
									{t('leadForm.fields.lastName')}{' '}
									<span className='text-accent'>
										{t('leadForm.requiredMark')}
									</span>
								</Label>
								<Input
									id='last_name'
									name='last_name'
									placeholder={t('leadForm.fields.lastNamePlaceholder')}
									value={formData.last_name}
									onChange={handleChange}
									className={errors.last_name ? 'border-destructive' : ''}
								/>
								{errors.last_name && (
									<p className='text-sm text-destructive'>{errors.last_name}</p>
								)}
							</div>

							<div className='space-y-2'>
								<Label htmlFor='email' className='text-foreground'>
									{t('leadForm.fields.email')}{' '}
									<span className='text-accent'>
										{t('leadForm.requiredMark')}
									</span>
								</Label>
								<Input
									id='email'
									name='email'
									type='email'
									placeholder={t('leadForm.fields.emailPlaceholder')}
									value={formData.email}
									onChange={handleChange}
									className={errors.email ? 'border-destructive' : ''}
								/>
								{errors.email && (
									<p className='text-sm text-destructive'>{errors.email}</p>
								)}
							</div>

							<div className='space-y-2'>
								<Label htmlFor='phone_number' className='text-foreground'>
									{t('leadForm.fields.phone')}{' '}
									<span className='text-accent'>
										{t('leadForm.requiredMark')}
									</span>
								</Label>
								<Input
										id='phone_number'
										name='phone_number'
									type='tel'
									placeholder={t('leadForm.fields.phonePlaceholder')}
										value={formData.phone_number}
									onChange={handleChange}
										className={errors.phone_number ? 'border-destructive' : ''}
								/>
									{errors.phone_number && (
										<p className='text-sm text-destructive'>{errors.phone_number}</p>
								)}
							</div>

							<div className='space-y-2'>
								<Label htmlFor='organization_name' className='text-foreground'>
									{t('leadForm.fields.company')}
								</Label>
								<Input
									id='organization_name'
									name='organization_name'
									placeholder={t('leadForm.fields.companyPlaceholder')}
									value={formData.organization_name}
									onChange={handleChange}
									className={errors.organization_name ? 'border-destructive' : ''}
								/>
								{errors.organization_name && (
									<p className='text-sm text-destructive'>{errors.organization_name}</p>
								)}
							</div>

							<Button
								type='submit'
								variant='hero'
								size='lg'
								className='w-full mt-4'
								disabled={isLoading}
							>
								{isLoading ? (
									t('leadForm.submit.sending')
								) : (
									<>
										{t('leadForm.submit.send')}
										<Send className='ml-2 h-4 w-4' />
									</>
								)}
							</Button>

							<p className='text-xs text-muted-foreground text-center mt-4'>
								{t('leadForm.agreement')}
							</p>
						</div>
					</form>
				</div>
			</div>
		</section>
	)
}

export default LeadForm
