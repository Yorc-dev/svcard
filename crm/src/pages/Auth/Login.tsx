import React, { useState, FormEvent, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  CButton,
  CCard,
  CCardBody,
  CCardGroup,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CRow,
  CAlert,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilUser } from '@coreui/icons'
import { useLoginMutation } from '../../store/auth/auth.api'
import AuthControls from '../../components/AuthControls'
import styles from './Auth.module.css'
import { loginSchema, LoginFormData } from './validation'

const Login: React.FC = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [login, { isLoading }] = useLoginMutation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof LoginFormData, string>>>({})

  // Change language if language parameter is provided in URL
  useEffect(() => {
    const languageParam = searchParams.get('language')
    if (languageParam && ['en', 'ky', 'ru'].includes(languageParam)) {
      i18n.changeLanguage(languageParam)
    }
  }, [searchParams, i18n])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setFieldErrors({})

    // Validate form data with Zod
    const validationResult = loginSchema.safeParse({ email, password })

    if (!validationResult.success) {
      const errors: Partial<Record<keyof LoginFormData, string>> = {}
      validationResult.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as keyof LoginFormData] = err.message
        }
      })
      setFieldErrors(errors)
      return
    }

    try {
      const result = await login(validationResult.data).unwrap()
      
      // Сохраняем токен в localStorage
      localStorage.setItem('svcard_token', JSON.stringify({ access: result.access_token }))
      
      // Перенаправляем на главную страницу
      navigate('/')
    } catch (err: any) {
      console.error('Login error:', err)
      setError(err?.data?.detail || t('auth.login.error') || 'Login failed. Please try again.')
    }
  }

  return (
    <div className={`bg-body-tertiary min-vh-100 d-flex flex-row align-items-center ${styles.authPage}`}>
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={8}>
            <AuthControls />
            <CCardGroup>
              <CCard className="p-4">
                <CCardBody>
                  <CForm onSubmit={handleSubmit}>
                    <h1>{t('auth.login.title')}</h1>
                    <p className="text-body-secondary">{t('auth.login.subtitle')}</p>
                    
                    {error && (
                      <CAlert color="danger" dismissible onClose={() => setError(null)}>
                        {error}
                      </CAlert>
                    )}

                    <CInputGroup className="mb-3">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        type="email"
                        placeholder={t('auth.login.username')}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          if (fieldErrors.email) {
                            setFieldErrors({ ...fieldErrors, email: undefined })
                          }
                        }}
                        disabled={isLoading}
                        className={fieldErrors.email ? 'is-invalid' : ''}
                      />
                    </CInputGroup>
                    {fieldErrors.email && (
                      <div className="text-danger small mb-3" style={{ marginTop: '-0.75rem' }}>
                        {fieldErrors.email}
                      </div>
                    )}
                    <CInputGroup className="mb-4">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        type="password"
                        placeholder={t('auth.login.password')}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value)
                          if (fieldErrors.password) {
                            setFieldErrors({ ...fieldErrors, password: undefined })
                          }
                        }}
                        disabled={isLoading}
                        className={fieldErrors.password ? 'is-invalid' : ''}
                      />
                    </CInputGroup>
                    {fieldErrors.password && (
                      <div className="text-danger small mb-4" style={{ marginTop: '-1rem' }}>
                        {fieldErrors.password}
                      </div>
                    )}
                    <CRow>
                      <CCol xs={6}>
                        <CButton 
                          type="submit" 
                          color="primary" 
                          className="px-4"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <>
                              <CSpinner size="sm" className="me-2" />
                              {t('auth.login.loading') || 'Loading...'}
                            </>
                          ) : (
                            t('auth.login.submit')
                          )}
                        </CButton>
                      </CCol>
                      <CCol xs={6} className="text-right">
                        <CButton color="link" className="px-0" disabled={isLoading}>
                          {t('auth.login.forgot')}
                        </CButton>
                      </CCol>
                    </CRow>
                  </CForm>
                </CCardBody>
              </CCard>
              <CCard className="text-white bg-primary py-5" style={{ width: '44%' }}>
                <CCardBody className="text-center">
                  <div>
                    <h2>{t('auth.login.signupTitle')}</h2>
                    <p>{t('auth.login.signupText')}</p>
                    <Link to="/register">
                      <CButton color="primary" className="mt-3" active tabIndex={-1}>
                        {t('auth.login.signupButton')}
                      </CButton>
                    </Link>
                  </div>
                </CCardBody>
              </CCard>
            </CCardGroup>
            <div className="text-center mt-3">
              <Link to="/" className="text-body-secondary">
                {t('auth.backToHome')}
              </Link>
            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Login