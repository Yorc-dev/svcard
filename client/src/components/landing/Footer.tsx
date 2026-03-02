import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import svcardLogo from '@/assets/svcard-logo.png'

const Footer = () => {
	const { t } = useTranslation()
	const currentYear = new Date().getFullYear()

	return (
		<footer className='bg-foreground py-6'>
			<div className='container mx-auto px-4'>
				<div className='pt-2'>
					<div className='flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted/50'>
						<p>{t('footer.rightsReserved', { year: currentYear })}</p>
						<div className='flex items-baseline gap-6'>
							<a href='#' className='leading-5 hover:text-muted/80 transition-colors'>
								{t('footer.privacyPolicy')}
							</a>
							<a href='#' className='leading-5 hover:text-muted/80 transition-colors'>
								{t('footer.termsOfUse')}
							</a>
							<div className='flex items-baseline gap-2'>
								<span className='leading-5'>{t('footer.developedBy')}</span>
								<a
									href='https://yorc.org/'
									target='_blank'
									rel='noreferrer'
									className='leading-5'
								>
									<img src='/YorcLogo.svg' alt='Yorc' className='h-5 w-auto' />
								</a>
							</div>
						</div>
					</div>
				</div>
			</div>
		</footer>
	)
}

export default Footer
