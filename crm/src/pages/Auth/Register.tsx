import React, { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  CButton,
  CCard,
  CCardBody,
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
import AuthControls from '../../components/AuthControls'
import styles from './Auth.module.css'
import { registerSchema, RegisterFormData } from './validation'
import { useRegisterMutation } from '../../store/auth/auth.api'

const Register: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [register, { isLoading }] = useRegisterMutation()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof RegisterFormData, string>>>({})

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setFieldErrors({})

    // Validate form data with Zod
    const validationResult = registerSchema.safeParse({
      username,
      email,
      password,
      repeatPassword,
    })

    if (!validationResult.success) {
      const errors: Partial<Record<keyof RegisterFormData, string>> = {}
      validationResult.error.issues.forEach((err) => {
        if (err.path[0]) {
          errors[err.path[0] as keyof RegisterFormData] = err.message
        }
      })
      setFieldErrors(errors)
      return
    }

    try {
      await register({
        full_name: validationResult.data.username,
        email: validationResult.data.email,
        password: validationResult.data.password,
      }).unwrap()

      setSuccess('Registration successful! Redirecting to login...')
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (err: any) {
      console.error('Registration error:', err)
      setError(err?.data?.detail || 'Registration failed. Please try again.')
    }
  }

  return (
    <div className={`bg-body-tertiary min-vh-100 d-flex flex-row align-items-center ${styles.authPage}`}>
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={9} lg={7} xl={6}>
            <div style={{ marginRight: '1.5rem' }}>
              <AuthControls />
            </div>
            <CCard className="mx-4">
              <CCardBody className="p-4">
                <CForm onSubmit={handleSubmit}>
                  <h1>{t('auth.register.title')}</h1>
                  <p className="text-body-secondary">{t('auth.register.subtitle')}</p>
                  
                  {error && (
                    <CAlert color="danger" dismissible onClose={() => setError(null)}>
                      {error}
                    </CAlert>
                  )}

                  {success && (
                    <CAlert color="success" dismissible onClose={() => setSuccess(null)}>
                      {success}
                    </CAlert>
                  )}

                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilUser} />
                    </CInputGroupText>
                    <CFormInput
                      placeholder={t('auth.register.username')}
                      autoComplete="username"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value)
                        if (fieldErrors.username) {
                          setFieldErrors({ ...fieldErrors, username: undefined })
                        }
                      }}
                      disabled={isLoading}
                      className={fieldErrors.username ? 'is-invalid' : ''}
                    />
                  </CInputGroup>
                  {fieldErrors.username && (
                    <div className="text-danger small mb-3" style={{ marginTop: '-0.75rem' }}>
                      {fieldErrors.username}
                    </div>
                  )}

                  <CInputGroup className="mb-3">
                    <CInputGroupText>@</CInputGroupText>
                    <CFormInput
                      type="email"
                      placeholder={t('auth.register.email')}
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

                  <CInputGroup className="mb-3">
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t('auth.register.password')}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => {
                        const newValue = e.target.value
                        setPassword(newValue)
                        if (fieldErrors.password) {
                          setFieldErrors({ ...fieldErrors, password: undefined })
                        }
                        
                        // Real-time password match validation
                        if (repeatPassword && newValue && newValue !== repeatPassword) {
                          setFieldErrors(prev => ({ ...prev, repeatPassword: t('auth.register.passwordsMismatch') }))
                        } else if (repeatPassword && newValue && newValue === repeatPassword) {
                          setFieldErrors(prev => ({ ...prev, repeatPassword: undefined }))
                        }
                      }}
                      disabled={isLoading}
                      className={fieldErrors.password ? 'is-invalid' : ''}
                    />
                    <CInputGroupText
                      style={{ cursor: 'pointer' }}
                      onClick={() => setShowPassword(!showPassword)}
                      role="button"
                      tabIndex={0}
                      title={showPassword ? t('hide') : t('show')}
                    >
                      <i className={`fa ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </CInputGroupText>
                  </CInputGroup>
                  {fieldErrors.password && (
                    <div className="text-danger small mb-3" style={{ marginTop: '-0.75rem' }}>
                      {fieldErrors.password}
                    </div>
                  )}

                  <CInputGroup className="mb-4">
                    <CInputGroupText>
                      <CIcon icon={cilLockLocked} />
                    </CInputGroupText>
                    <CFormInput
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t('auth.register.repeatPassword')}
                      autoComplete="new-password"
                      value={repeatPassword}
                      onChange={(e) => {
                        const newValue = e.target.value
                        setRepeatPassword(newValue)
                        
                        // Real-time password match validation
                        if (newValue && password && newValue !== password) {
                          setFieldErrors({ ...fieldErrors, repeatPassword: t('auth.register.passwordsMismatch') })
                        } else {
                          setFieldErrors({ ...fieldErrors, repeatPassword: undefined })
                        }
                      }}
                      disabled={isLoading}
                      className={fieldErrors.repeatPassword ? 'is-invalid' : ''}
                    />
                    <CInputGroupText
                      style={{ cursor: 'pointer' }}
                      onClick={() => setShowPassword(!showPassword)}
                      role="button"
                      tabIndex={0}
                      title={showPassword ? t('hide') : t('show')}
                    >
                      <i className={`fa ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                    </CInputGroupText>
                  </CInputGroup>
                  {fieldErrors.repeatPassword && (
                    <div className="text-danger small mb-4" style={{ marginTop: '-1rem' }}>
                      {fieldErrors.repeatPassword}
                    </div>
                  )}

                  <div className="d-grid">
                    <CButton type="submit" color="success" disabled={isLoading}>
                      {isLoading ? (
                        <>
                          <CSpinner size="sm" className="me-2" />
                          Loading...
                        </>
                      ) : (
                        t('auth.register.submit')
                      )}
                    </CButton>
                  </div>
                </CForm>
              </CCardBody>
            </CCard>
            <div className="text-center mt-3">
              <Link to="/" className="text-body-secondary">
                {t('auth.backToHome')}
              </Link>
              <span className="text-body-secondary mx-2">·</span>
              <Link to="/login" className="text-body-secondary">
                {t('auth.register.toLogin')}
              </Link>
            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Register
