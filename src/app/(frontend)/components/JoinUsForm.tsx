// components/JoinUsForm.tsx
'use client'

import React, { useMemo, useState } from 'react'
import { useFormStatus } from 'react-dom'
import type { JoinForm as JoinFormType } from '@/payload-types'
import styles from './JoinUsForm.module.css' // Import the CSS module
import { US_STATES } from '@/lib/data/states';

// ---------- Types derived from your UI needs (kept same as before) ----------

type BasicsCfg = {
  enabled?: boolean
  label?: string
  required?: boolean
}

type AddressBasicsCfg = BasicsCfg & {
  streetLabel?: string
  cityLabel?: string
  stateLabel?: string
  postalCodeLabel?: string
  countryLabel?: string
}

type Basics = {
  name?: BasicsCfg
  phone?: BasicsCfg
  address?: AddressBasicsCfg
  email?: BasicsCfg
}

type MCOption = { label: string; value: string }

type BlockBase = {
  id: string
  blockType: 'shortText' | 'longText' | 'multipleChoice' | 'yesNo'
  enabled?: boolean
  question: string
  key: string
  required?: boolean
}

type ShortTextBlock = BlockBase & {
  blockType: 'shortText'
  placeholder?: string
}

type LongTextBlock = BlockBase & {
  blockType: 'longText'
}

type MultipleChoiceBlock = BlockBase & {
  blockType: 'multipleChoice'
  allowMultiple?: boolean
  options: MCOption[]
}

type YesNoBlock = BlockBase & {
  blockType: 'yesNo'
  yesLabel?: string
  noLabel?: string
}

type AnyBlock = ShortTextBlock | LongTextBlock | MultipleChoiceBlock | YesNoBlock

interface JoinFormGlobal {
  basics?: Basics
  questions?: AnyBlock[]
  schemaVersion?: number
}

// ---------- Helpers (unchanged) ----------

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
const phoneLooksOkay = (raw: string) => {
  const digits = (raw.match(/\d/g) || []).length
  return /^\+?[0-9 ()\-\.]{7,}$/.test(raw) && digits >= 7
}

const formatAddressLine = (a: Partial<Record<'street'|'city'|'state'|'postalCode'|'country', string>>) => {
  const p1 = [a.street].filter(Boolean).join(' ')
  const p2 = [a.city, a.state, a.postalCode].filter(Boolean).join(', ')
  const p3 = [a.country].filter(Boolean).join(' ')
  return [p1, p2, p3].filter(Boolean).join(' — ')
}

// Submit button that reflects server action pending state
function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className={styles.button} disabled={pending}>
      {pending ? 'Submitting…' : 'Submit'}
    </button>
  )
}

// ---------- Component ----------

type Props = {
  form: JoinFormType // coming directly from payload.findGlobal({ slug: 'joinForm' })
  submitAction: (fd: FormData) => Promise<{ ok: boolean; message?: string }>
}

export default function JoinUsForm({ form: rawForm, submitAction }: Props) {
  // Normalize nullable payload fields into the shape the component expects
  const form: JoinFormGlobal = useMemo(() => {
    const bool = (v: boolean | null | undefined) => !!v
    const str = (v: string | null | undefined, fallback?: string) => (v ?? fallback)

    const basics: Basics | undefined = rawForm?.basics ? {
      name: rawForm.basics.name ? {
        enabled: bool(rawForm.basics.name.enabled),
        label: str(rawForm.basics.name.label, 'Full Name'),
        required: bool(rawForm.basics.name.required),
      } : undefined,
      email: rawForm.basics.email ? {
        enabled: bool(rawForm.basics.email.enabled),
        label: str(rawForm.basics.email.label, 'Email'),
        required: bool(rawForm.basics.email.required),
      } : undefined,
      phone: rawForm.basics.phone ? {
        enabled: bool(rawForm.basics.phone.enabled),
        label: str(rawForm.basics.phone.label, 'Phone'),
        required: bool(rawForm.basics.phone.required),
      } : undefined,
      address: rawForm.basics.address ? {
        enabled: bool(rawForm.basics.address.enabled),
        label: str(rawForm.basics.address.label, 'Address'),
        required: bool(rawForm.basics.address.required),
        // optional per-part labels (use defaults below if absent)
      } : undefined,
    } : undefined

    const questions: AnyBlock[] = (rawForm?.questions ?? []).map((q: any) => {
      const base = {
        id: String(q.id),
        enabled: bool(q.enabled),
        question: str(q.question, ''),
        key: str(q.key, ''),
        required: bool(q.required),
      }
      if (q.blockType === 'shortText') {
        return { ...base, blockType: 'shortText', placeholder: q.placeholder ?? undefined } as ShortTextBlock
      }
      if (q.blockType === 'longText') {
        return { ...base, blockType: 'longText' } as LongTextBlock
      }
      if (q.blockType === 'yesNo') {
        return { ...base, blockType: 'yesNo', yesLabel: q.yesLabel ?? 'Yes', noLabel: q.noLabel ?? 'No' } as YesNoBlock
      }
      // multipleChoice
      const options = (q.options ?? []).map((o: any) => ({
        label: str(o.label, ''),
        value: str(o.value, ''),
      }))
      return { ...base, blockType: 'multipleChoice', allowMultiple: bool(q.allowMultiple), options } as MultipleChoiceBlock
    })

    return {
      basics,
      questions,
      schemaVersion: rawForm?.schemaVersion ?? 1,
    }
  }, [rawForm])

  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  // answers state: key -> value
  const [values, setValues] = useState<Record<string, any>>({})
  const [address, setAddress] = useState<{street?: string; city?: string; state?: string; postalCode?: string; country?: string}>({
    country: 'US', // Set country to "United States"
  })

  // Build renderable list (unchanged)
  const allFields = useMemo(() => {
    const arr: Array<{ key: string; label: string; required?: boolean; type: 'text' | 'tel' | 'email' | 'address' | AnyBlock['blockType']; block?: AnyBlock }> = []

    if (form?.basics?.name?.enabled) {
      arr.push({ key: 'name', label: form.basics.name.label || 'Full Name', required: form.basics.name.required, type: 'text' })
    }
    if (form?.basics?.email?.enabled) {
      arr.push({ key: 'email', label: form.basics.email.label || 'Email', required: form.basics.email.required, type: 'email' })
    }
    if (form?.basics?.phone?.enabled) {
      arr.push({ key: 'phone', label: form.basics.phone.label || 'Phone', required: form.basics.phone.required, type: 'tel' })
    }
    if (form?.basics?.address?.enabled) {
      arr.push({ key: 'address', label: form.basics.address.label || 'Address', required: form.basics.address.required, type: 'address' })
    }

    for (const q of form?.questions || []) {
      if (!q.enabled) continue
      const lowerQ = q.question?.toLowerCase?.() || ''
      const isEmail = q.key === 'email' || lowerQ === 'email'
      const isPhone = q.key === 'phone' || lowerQ === 'phone' || lowerQ.includes('phone number')

      if (isEmail) {
        arr.push({ key: q.key, label: q.question || 'Email', required: q.required, type: 'email', block: q })
        continue
      }
      if (isPhone) {
        arr.push({ key: q.key, label: q.question || 'Phone', required: q.required, type: 'tel', block: q })
        continue
      }
      arr.push({ key: q.key, label: q.question, required: q.required, type: q.blockType, block: q })
    }

    return arr
  }, [form])

  const requiredKeys = useMemo(() => new Set(allFields.filter(f => f.required).map(f => f.key)), [allFields])

  const onChange = (key: string, value: any) => setValues(prev => ({ ...prev, [key]: value }))

  const onCheckboxGroupChange = (key: string, val: string, checked: boolean) => {
    setValues(prev => {
      const current: string[] = Array.isArray(prev[key]) ? prev[key] : []
      const next = new Set(current)
      if (checked) next.add(val)
      else next.delete(val)
      return { ...prev, [key]: Array.from(next) }
    })
  }

  const validate = () => {
    for (const key of requiredKeys) {
      if (key === 'address') continue
      const v = values[key]
      if (v === undefined || v === null || v === '') return `Please fill: ${key}`
      if (Array.isArray(v) && v.length === 0) return `Please select at least one option for: ${key}`
    }

    const emailField = allFields.find(f => f.type === 'email')
    if (emailField) {
      const v = values[emailField.key]
      if (emailField.required || (v && v !== '')) {
        if (!emailRegex.test(String(v || ''))) return 'Please enter a valid email address'
      }
    }

    const phoneField = allFields.find(f => f.type === 'tel')
    if (phoneField) {
      const v = values[phoneField.key]
      if (phoneField.required || (v && v !== '')) {
        if (!phoneLooksOkay(String(v || ''))) return 'Please enter a valid phone number'
      }
    }

    const addrEnabled = allFields.find(f => f.type === 'address')
    if (addrEnabled) {
      const needAll = addrEnabled.required
      const missing: string[] = []
      const parts = {
        street: address.street?.trim(),
        city: address.city?.trim(),
        state: address.state?.trim(),
        postalCode: address.postalCode?.trim(),
        country: address.country?.trim(),
      }
      if (needAll) {
        for (const [k, v] of Object.entries(parts)) {
          if (!v) missing.push(k)
        }
      } else {
        const anyFilled = Object.values(parts).some(Boolean)
        if (anyFilled) {
          for (const [k, v] of Object.entries(parts)) {
            if (!v) missing.push(k)
          }
        }
      }
      if (missing.length) return `Please fill address: ${missing.join(', ')}`
    }

    return null
  }

  // We keep your validation UX but wire submission to the server action.
  const beforeSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    setSubmitted(false)
    const vErr = validate()
    if (vErr) {
      e.preventDefault()
      setError(vErr)
      return
    }
    setError(null)
  }

  // Labels for address fields (admin can customize later from Global if desired)
  const addrLabels = {
    street: 'Street',
    city: 'City',
    state: 'State',
    postalCode: 'Postal Code',
    country: 'Country',
  }

  return (
    <form
      action={async (fd) => {
        // inject formatted address hidden value before submitAction
        const addrLine = formatAddressLine(address)
        if (addrLine) fd.set('answers[address]', addrLine)

        const res = await submitAction(fd)
        if (res.ok) {
          setSubmitted(true)
          setValues({})
          setAddress({})
          setError(null)
        } else {
          setSubmitted(false)
          setError(res.message || 'Submission failed')
        }
      }}
      onSubmit={beforeSubmit}
      className={styles.form}
    >
      {/* Submission status */}
      {submitted && (
        <div role="status" className={styles.status}>
          Thank you! Your application has been received.
        </div>
      )}

      {/* Error message */}
      {error && (
        <div role="alert" className={styles.alert}>
          {error}
        </div>
      )}

      {/* Form fields */}
      {allFields.map(f => {
        const val = values[f.key] ?? ''
        const reqMark = f.required ? ' *' : ''

        if (f.type === 'text' || f.type === 'tel' || f.type === 'email') {
          const inputProps: any = {
            name: `answers[${f.key}]`,       // <-- server action reads this
            value: val,
            onChange: (e: any) => onChange(f.key, e.target.value),
            required: !!f.required,
          }
          let type = 'text'
          if (f.type === 'tel') type = 'tel'
          if (f.type === 'email') type = 'email'
          if (type === 'tel') inputProps.pattern = "^\\+?[0-9 ()\\-\\.]{7,}$"
          if (type === 'email') inputProps.inputMode = 'email'

          return (
            <label key={f.key} className={styles.label}>
              {/* Single-line input field */}
              <span>{f.label}{reqMark}</span>
              <input type={type} {...inputProps} />
            </label>
          )
        }

        if (f.type === 'address') {
          const required = !!f.required
          // formatted address is added to FormData in action handler
          return (
            <fieldset key={f.key} className={styles.fieldset}>
              {/* Address fields */}
              <legend className={styles.legend}>Address{reqMark}</legend>
              <label className={styles.label}>
                <span>{addrLabels.street}{required ? ' *' : ''}</span>
                <input
                  type="text"
                  value={address.street || ''}
                  onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                  required={required}
                />
              </label>
              <div className={`${styles.grid} ${styles.gridTwoColumns}`}>
                <label className={styles.label}>
                  <span>{addrLabels.city}{required ? ' *' : ''}</span>
                  <input
                    type="text"
                    value={address.city || ''}
                    onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                    required={required}
                  />
                </label>
                <label className={styles.label}>
                  <span>{addrLabels.state}{required ? ' *' : ''}</span>
                  <select
                    value={address.state || ''}
                    onChange={e => setAddress(a => ({ ...a, state: e.target.value }))}
                    required
                  >
                    <option value="" disabled>Select state</option>
                    {US_STATES.map(s => (
                      <option key={s.code} value={s.code}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className={`${styles.grid} ${styles.gridTwoColumns}`}>
                <label className={styles.label}>
                  <span>{addrLabels.postalCode}{required ? ' *' : ''}</span>
                  <input
                    type="text"
                    value={address.postalCode || ''}
                    onChange={e => setAddress(a => ({ ...a, postalCode: e.target.value }))}
                    required={required}
                    inputMode="numeric"
                  />
                </label>
                <label className={styles.label}>
                  <span>{addrLabels.country}</span>
                  <input
                    type="text"
                    value="United States"
                    readOnly // Make the country field read-only
                  />
                </label>
              </div>
            </fieldset>
          )
        }

        const b = f.block as AnyBlock
        if (b?.blockType === 'shortText') {
          const s = b as ShortTextBlock
          return (
            <label key={f.key} className={styles.label}>
              {/* Short text field */}
              <span>{f.label}{reqMark}</span>
              <input
                type={'text'}
                name={`answers[${f.key}]`}
                value={val}
                onChange={e => onChange(f.key, e.target.value)}
                placeholder={s.placeholder}
                required={!!f.required}
              />
            </label>
          )
        }

        if (b?.blockType === 'longText') {
          return (
            <label key={f.key} className={styles.label}>
              {/* Long text field */}
              <span>{f.label}{reqMark}</span>
              <textarea
                name={`answers[${f.key}]`}
                value={val}
                onChange={e => onChange(f.key, e.target.value)}
                rows={4}
                required={!!f.required}
              />
            </label>
          )
        }

        if (b?.blockType === 'yesNo') {
          const y = b as YesNoBlock
          const yesLabel = y.yesLabel || 'Yes'
          const noLabel = y.noLabel || 'No'
          const value = values[f.key]
          return (
            <fieldset key={f.key} className={styles.fieldset}>
              {/* Yes/No question */}
              <legend className={styles.legend}>{f.label}{reqMark}</legend>
              <label className={styles.label}>
                <input
                  type="radio"
                  name={`answers[${f.key}]`}
                  value="true"
                  checked={value === true || value === 'true'}
                  onChange={() => onChange(f.key, true)}
                  required={!!f.required}
                />{' '}
                {yesLabel}
              </label>
              <label className={styles.label}>
                <input
                  type="radio"
                  name={`answers[${f.key}]`}
                  value="false"
                  checked={value === false || value === 'false'}
                  onChange={() => onChange(f.key, false)}
                  required={!!f.required}
                />{' '}
                {noLabel}
              </label>
            </fieldset>
          )
        }

        if (b?.blockType === 'multipleChoice') {
          const m = b as MultipleChoiceBlock
          const options = m.options || []

          if (m.allowMultiple) {
            const selected: string[] = Array.isArray(values[f.key]) ? values[f.key] : []
            return (
              <fieldset key={f.key} className={styles.fieldset}>
                {/* Multiple select question */}
                <legend className={styles.legend}>{f.label}{reqMark}</legend>
                {options.map(opt => (
                  <label key={opt.value} className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      name={`answers[${f.key}][]`}     // <-- arrays
                      value={opt.value}
                      checked={selected.includes(opt.value)}
                      onChange={e => onCheckboxGroupChange(f.key, opt.value, e.target.checked)}
                      required={!!f.required && selected.length === 0}
                    />{' '}
                    {opt.label}
                  </label>
                ))}
              </fieldset>
            )
          }

          return (
            <fieldset key={f.key} className={styles.fieldset}>
              {/* Single choice question */}
              <legend className={styles.legend}>{f.label}{reqMark}</legend>
              {options.map(opt => (
                <label key={opt.value} className={styles.checkboxLabel}>
                  <input
                    type="radio"
                    name={`answers[${f.key}]`}
                    value={opt.value}
                    checked={values[f.key] === opt.value}
                    onChange={() => onChange(f.key, opt.value)}
                    required={!!f.required}
                  />{' '}
                  {opt.label}
                </label>
              ))}
            </fieldset>
          )
        }

        return null
      })}

      {/* Submit button */}
      <SubmitButton />
    </form>
  )
}