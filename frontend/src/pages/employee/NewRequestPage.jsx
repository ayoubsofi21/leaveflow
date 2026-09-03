import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  FileText,
  Loader2,
  Upload,
  UserRound,
  X,
} from 'lucide-react'

import { useAuth } from '../../hooks/useAuth'
import { leaveService } from '../../services/leaveService'
import { PERIOD_TYPES } from '../../utils/constants'

function NewRequestPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [calculating, setCalculating] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  const [leaveTypes, setLeaveTypes] = useState([])
  const [balances, setBalances] = useState([])

  const [calculatedDuration, setCalculatedDuration] = useState(0)

  const [form, setForm] = useState({
    leave_type_id: '',
    start_date: '',
    end_date: '',
    period_type: PERIOD_TYPES.FULL_DAY,
    reason: '',
    attachment: null,

    plan_type: '',
    replacement_user_id: '',
    makeup_date: '',
    replacement_description: '',
  })

  useEffect(() => {
  const loadData = async () => {
    try {
      setLoadingTypes(true)

      const response = await leaveService.getLeaveTypes()

      const data = response.data?.data || response.data || []

      setLeaveTypes(data)
    } catch (err) {
      console.error(err)
      setError(
        'Impossible de charger les types de congés.'
      )
    } finally {
      setLoadingTypes(false)
    }
  }

  loadData()
}, [])

  async function loadInitialData() {
    try {
      /*
       * Ton endpoint /leave-balances est déjà disponible.
       *
       * Pour les types de congé, on utilise les types présents
       * dans les balances lorsque possible.
       *
       * Si tu n'as pas encore créé l'endpoint public GET /leave-types,
       * cette logique évite de bloquer la page.
       */
      const balanceResponse = await leaveService.getBalances()

      const balanceData =
        balanceResponse.data?.data ||
        balanceResponse.data ||
        []

      const normalizedBalances = Array.isArray(balanceData)
        ? balanceData
        : []

      setBalances(normalizedBalances)

      const types = normalizedBalances
        .map((balance) =>
          balance.leave_type || balance.leaveType
        )
        .filter(Boolean)

      setLeaveTypes(uniqueById(types))
    } catch (err) {
      console.error(err)
      setError(
        'Impossible de charger les informations nécessaires.'
      )
    }
  }

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    setError('')
  }

  const selectedLeaveType = useMemo(() => {
    return leaveTypes.find(
      (type) =>
        String(type.id) === String(form.leave_type_id)
    )
  }, [leaveTypes, form.leave_type_id])

  const selectedBalance = useMemo(() => {
    return balances.find(
      (balance) =>
        String(
          balance.leave_type_id ||
            balance.leaveType?.id ||
            balance.leave_type?.id
        ) === String(form.leave_type_id)
    )
  }, [balances, form.leave_type_id])

  const requiresDocument =
    selectedLeaveType?.requires_document === true ||
    selectedLeaveType?.requires_document === 1 ||
    selectedLeaveType?.requires_document === '1'

  const requiresBalance =
    selectedLeaveType?.requires_balance === true ||
    selectedLeaveType?.requires_balance === 1 ||
    selectedLeaveType?.requires_balance === '1'

  const isTrainer =
    user?.roles?.some((role) =>
      typeof role === 'string'
        ? role === 'trainer'
        : role.name === 'trainer'
    )

  useEffect(() => {
    if (
      !form.start_date ||
      !form.end_date ||
      !form.leave_type_id
    ) {
      setCalculatedDuration(0)
      return
    }

    calculateDuration()
  }, [
    form.start_date,
    form.end_date,
    form.period_type,
    form.leave_type_id,
  ])

  async function calculateDuration() {
    try {
      setCalculating(true)

      const response = await leaveService.calculate({
        leave_type_id: form.leave_type_id,
        start_date: form.start_date,
        end_date: form.end_date,
        period_type: form.period_type,
      })

      const duration =
        response.data?.duration ??
        response.data?.data?.duration ??
        0

      setCalculatedDuration(Number(duration))
    } catch (err) {
      setCalculatedDuration(0)
    } finally {
      setCalculating(false)
    }
  }

  function validateStepOne() {
    if (!form.leave_type_id) {
      setError('Veuillez sélectionner un type de congé.')
      return false
    }

    if (!form.start_date || !form.end_date) {
      setError('Veuillez sélectionner les dates.')
      return false
    }

    if (
      new Date(form.start_date) >
      new Date(form.end_date)
    ) {
      setError(
        'La date de début doit être avant la date de fin.'
      )
      return false
    }

    if (calculatedDuration <= 0) {
      setError(
        'La période sélectionnée ne contient aucun jour ouvrable.'
      )
      return false
    }

    if (requiresBalance) {
      const remaining = Number(
        selectedBalance?.remaining_days || 0
      )

      if (calculatedDuration > remaining) {
        setError(
          `Solde insuffisant. Il vous reste ${remaining} jour(s).`
        )
        return false
      }
    }

    return true
  }

  function validateStepTwo() {
    if (!form.reason.trim()) {
      setError('Veuillez saisir le motif de votre demande.')
      return false
    }

    if (requiresDocument && !form.attachment) {
      setError(
        'Un justificatif est obligatoire pour ce type de congé.'
      )
      return false
    }

    return true
  }

  function validateStepThree() {
    if (!isTrainer) {
      return true
    }

    if (!form.plan_type) {
      setError(
        'Veuillez choisir un mode de continuité pédagogique.'
      )
      return false
    }

    if (
      form.plan_type === 'replacement' &&
      !form.replacement_user_id
    ) {
      setError(
        'Veuillez sélectionner un collègue remplaçant.'
      )
      return false
    }

    if (
      form.plan_type === 'makeup' &&
      !form.makeup_date
    ) {
      setError(
        'Veuillez sélectionner une date de rattrapage.'
      )
      return false
    }

    return true
  }

  function nextStep() {
    setError('')

    if (step === 1 && !validateStepOne()) {
      return
    }

    if (step === 2 && !validateStepTwo()) {
      return
    }

    setStep((current) => Math.min(current + 1, 3))
  }

  function previousStep() {
    setError('')
    setStep((current) => Math.max(current - 1, 1))
  }

  async function submitRequest() {
    setError('')

    if (!validateStepThree()) {
      return
    }

    try {
      setLoading(true)

      const formData = new FormData()

      formData.append(
        'leave_type_id',
        form.leave_type_id
      )

      formData.append(
        'start_date',
        form.start_date
      )

      formData.append(
        'end_date',
        form.end_date
      )

      formData.append(
        'period_type',
        form.period_type
      )

      formData.append(
        'reason',
        form.reason.trim()
      )

      if (form.attachment) {
        formData.append(
          'attachment',
          form.attachment
        )
      }

      if (isTrainer) {
        formData.append(
          'replacement_plan[plan_type]',
          form.plan_type
        )

        if (form.plan_type === 'replacement') {
          formData.append(
            'replacement_plan[replacement_user_id]',
            form.replacement_user_id
          )
        }

        if (form.plan_type === 'makeup') {
          formData.append(
            'replacement_plan[makeup_date]',
            form.makeup_date
          )
        }

        if (form.replacement_description.trim()) {
          formData.append(
            'replacement_plan[description]',
            form.replacement_description.trim()
          )
        }
      }

      await leaveService.create(formData)

      setSuccess(true)
    } catch (err) {
      console.error(err)

      const responseErrors =
        err.response?.data?.errors

      if (responseErrors) {
        const firstError = Object.values(
          responseErrors
        )?.[0]?.[0]

        setError(
          firstError ||
            'Veuillez vérifier les informations saisies.'
        )
      } else {
        setError(
          err.response?.data?.message ||
            'Impossible de créer la demande.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return <SuccessState />
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 mt-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/dashboard"
          className="
            rounded-xl border border-slate-200
            bg-white p-2.5 text-slate-600
            transition hover:bg-slate-50
          "
        >
          <ArrowLeft size={19} />
        </Link>

        <div>
          <p className="text-sm font-medium text-indigo-600">
            Demande de congé
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Nouvelle demande
          </h1>
        </div>
      </div>

      {/* Steps */}
      <StepIndicator currentStep={step} />

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <X size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Content */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        {step === 1 && (
          <StepOne
            form={form}
            updateField={updateField}
            leaveTypes={leaveTypes}
            selectedBalance={selectedBalance}
            selectedLeaveType={selectedLeaveType}
            calculatedDuration={calculatedDuration}
            calculating={calculating}
            requiresBalance={requiresBalance}
          />
        )}

        {step === 2 && (
          <StepTwo
            form={form}
            updateField={updateField}
            requiresDocument={requiresDocument}
          />
        )}

        {step === 3 && (
          <StepThree
            form={form}
            updateField={updateField}
            isTrainer={isTrainer}
            selectedLeaveType={selectedLeaveType}
            calculatedDuration={calculatedDuration}
            selectedBalance={selectedBalance}
          />
        )}

        {/* Footer */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={previousStep}
            disabled={step === 1 || loading}
            className="
              inline-flex items-center justify-center gap-2
              rounded-xl border border-slate-200
              px-5 py-3 text-sm font-semibold
              text-slate-600 transition
              hover:bg-slate-50
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <ArrowLeft size={17} />
            Retour
          </button>

          {step < 3 ? (
            <button
              type="button"
              onClick={nextStep}
              className="
                inline-flex items-center justify-center gap-2
                rounded-xl bg-indigo-600 px-5 py-3
                text-sm font-semibold text-white
                shadow-lg shadow-indigo-200
                transition hover:bg-indigo-700
              "
            >
              Continuer
              <ArrowRight size={17} />
            </button>
          ) : (
            <button
              type="button"
              onClick={submitRequest}
              disabled={loading}
              className="
                inline-flex items-center justify-center gap-2
                rounded-xl bg-indigo-600 px-6 py-3
                text-sm font-semibold text-white
                shadow-lg shadow-indigo-200
                transition hover:bg-indigo-700
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loading ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Envoi...
                </>
              ) : (
                <>
                  <Check size={17} />
                  Envoyer la demande
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

/* =========================================================
   STEP 1
========================================================= */

function StepOne({
  form,
  updateField,
  leaveTypes,
  selectedBalance,
  selectedLeaveType,
  calculatedDuration,
  calculating,
  requiresBalance,
}) {
  const remaining = Number(
    selectedBalance?.remaining_days || 0
  )

  const afterRequest = Math.max(
    remaining - calculatedDuration,
    0
  )

  return (
    <div className="space-y-8">
      <SectionHeader
        icon={CalendarDays}
        title="Période et type"
        description="Choisissez le type de congé et la période souhaitée."
      />

      {/* Leave type */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Type de congé
        </label>

        <select
          value={form.leave_type_id}
          onChange={(event) =>
            updateField(
              'leave_type_id',
              event.target.value
            )
          }
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
        >
          <option value="">
            Sélectionner un type de congé
          </option>

          {leaveTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.name}
            </option>
          ))}
        </select>
      </div>

      {/* Dates */}
      <div className="grid gap-5 md:grid-cols-2">
        <InputField
          label="Date de début"
          type="date"
          value={form.start_date}
          onChange={(value) =>
            updateField('start_date', value)
          }
        />

        <InputField
          label="Date de fin"
          type="date"
          value={form.end_date}
          min={form.start_date}
          onChange={(value) =>
            updateField('end_date', value)
          }
        />
      </div>

      {/* Period */}
      <div>
        <label className="mb-3 block text-sm font-semibold text-slate-700">
          Période
        </label>

        <div className="grid gap-3 sm:grid-cols-3">
          <PeriodOption
            value="full_day"
            label="Journée complète"
            active={form.period_type === 'full_day'}
            onClick={() =>
              updateField(
                'period_type',
                'full_day'
              )
            }
          />

          <PeriodOption
            value="morning"
            label="Matin"
            active={form.period_type === 'morning'}
            onClick={() =>
              updateField(
                'period_type',
                'morning'
              )
            }
          />

          <PeriodOption
            value="afternoon"
            label="Après-midi"
            active={form.period_type === 'afternoon'}
            onClick={() =>
              updateField(
                'period_type',
                'afternoon'
              )
            }
          />
        </div>
      </div>

      {/* Calculation */}
      <div className="rounded-2xl bg-slate-50 p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Durée calculée
            </p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {calculating ? (
                <Loader2
                  size={26}
                  className="animate-spin text-indigo-600"
                />
              ) : (
                <>
                  {calculatedDuration}
                  <span className="ml-2 text-sm font-medium text-slate-500">
                    jour
                    {calculatedDuration > 1
                      ? 's'
                      : ''}
                  </span>
                </>
              )}
            </p>
          </div>

          <CalendarDays
            size={32}
            className="text-indigo-500"
          />
        </div>

        {requiresBalance && selectedLeaveType && (
          <div className="mt-5 grid gap-3 border-t border-slate-200 pt-5 sm:grid-cols-3">
            <BalanceMini
              label="Solde actuel"
              value={remaining}
            />

            <BalanceMini
              label="Demandé"
              value={calculatedDuration}
            />

            <BalanceMini
              label="Après demande"
              value={afterRequest}
            />
          </div>
        )}
      </div>
    </div>
  )
}

/* =========================================================
   STEP 2
========================================================= */

function StepTwo({
  form,
  updateField,
  requiresDocument,
}) {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={FileText}
        title="Motif et justificatif"
        description="Ajoutez les informations nécessaires à votre demande."
      />

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">
          Motif
        </label>

        <textarea
          value={form.reason}
          onChange={(event) =>
            updateField(
              'reason',
              event.target.value
            )
          }
          rows={6}
          maxLength={1000}
          placeholder="Expliquez brièvement le motif de votre demande..."
          className="
            w-full resize-none rounded-xl
            border border-slate-200
            px-4 py-3 text-sm text-slate-700
            outline-none transition
            placeholder:text-slate-400
            focus:border-indigo-500
            focus:ring-4 focus:ring-indigo-100
          "
        />

        <div className="mt-2 text-right text-xs text-slate-400">
          {form.reason.length}/1000
        </div>
      </div>

      <FileUploader
        file={form.attachment}
        required={requiresDocument}
        onChange={(file) =>
          updateField('attachment', file)
        }
      />
    </div>
  )
}

/* =========================================================
   STEP 3
========================================================= */

function StepThree({
  form,
  updateField,
  isTrainer,
  selectedLeaveType,
  calculatedDuration,
  selectedBalance,
}) {
  return (
    <div className="space-y-8">
      <SectionHeader
        icon={Check}
        title="Récapitulatif"
        description="Vérifiez les informations avant d'envoyer votre demande."
      />

      {/* Summary */}
      <div className="rounded-2xl border border-slate-200">
        <SummaryRow
          label="Type de congé"
          value={selectedLeaveType?.name || '-'}
        />

        <SummaryRow
          label="Période"
          value={`${formatDisplayDate(
            form.start_date
          )} → ${formatDisplayDate(form.end_date)}`}
        />

        <SummaryRow
          label="Période de journée"
          value={getPeriodLabel(form.period_type)}
        />

        <SummaryRow
          label="Durée"
          value={`${calculatedDuration} jour${
            calculatedDuration > 1 ? 's' : ''
          }`}
        />

        {selectedBalance && (
          <SummaryRow
            label="Solde après demande"
            value={`${Math.max(
              Number(selectedBalance.remaining_days || 0) -
                calculatedDuration,
              0
            )} jour(s)`}
          />
        )}

        <SummaryRow
          label="Justificatif"
          value={
            form.attachment
              ? form.attachment.name
              : 'Aucun'
          }
        />

        <SummaryRow
          label="Motif"
          value={form.reason || '-'}
        />
      </div>

      {/* Trainer continuity */}
      {isTrainer && (
        <TrainerPlan
          form={form}
          updateField={updateField}
        />
      )}
    </div>
  )
}

/* =========================================================
   TRAINER PLAN
========================================================= */

function TrainerPlan({ form, updateField }) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-indigo-100 p-2.5 text-indigo-600">
          <UserRound size={20} />
        </div>

        <div>
          <h3 className="font-semibold text-slate-900">
            Continuité pédagogique
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Les formateurs doivent prévoir une solution
            pendant leur absence.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() =>
            updateField(
              'plan_type',
              'replacement'
            )
          }
          className={`
            rounded-xl border p-4 text-left transition
            ${
              form.plan_type === 'replacement'
                ? 'border-indigo-500 bg-white ring-2 ring-indigo-100'
                : 'border-slate-200 bg-white hover:border-indigo-300'
            }
          `}
        >
          <p className="font-semibold text-slate-900">
            Remplacement
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Un collègue assure les cours.
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            updateField('plan_type', 'makeup')
          }
          className={`
            rounded-xl border p-4 text-left transition
            ${
              form.plan_type === 'makeup'
                ? 'border-indigo-500 bg-white ring-2 ring-indigo-100'
                : 'border-slate-200 bg-white hover:border-indigo-300'
            }
          `}
        >
          <p className="font-semibold text-slate-900">
            Rattrapage
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Les cours seront rattrapés.
          </p>
        </button>
      </div>

      {form.plan_type === 'replacement' && (
        <div className="mt-5 space-y-4">
          <InputField
            label="ID du collègue remplaçant"
            type="number"
            value={form.replacement_user_id}
            onChange={(value) =>
              updateField(
                'replacement_user_id',
                value
              )
            }
            placeholder="Ex: 12"
          />

          <textarea
            value={form.replacement_description}
            onChange={(event) =>
              updateField(
                'replacement_description',
                event.target.value
              )
            }
            rows={3}
            placeholder="Informations complémentaires..."
            className="
              w-full resize-none rounded-xl
              border border-slate-200 bg-white
              px-4 py-3 text-sm
              outline-none focus:border-indigo-500
              focus:ring-4 focus:ring-indigo-100
            "
          />
        </div>
      )}

      {form.plan_type === 'makeup' && (
        <div className="mt-5">
          <InputField
            label="Date de rattrapage"
            type="date"
            value={form.makeup_date}
            onChange={(value) =>
              updateField(
                'makeup_date',
                value
              )
            }
          />
        </div>
      )}
    </div>
  )
}

/* =========================================================
   FILE UPLOADER
========================================================= */

function FileUploader({
  file,
  onChange,
  required,
}) {
  function handleFile(event) {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) {
      return
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
    ]

    if (!allowedTypes.includes(selectedFile.type)) {
      alert(
        'Format non accepté. Utilisez PDF, JPG ou PNG.'
      )
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      alert(
        'Le fichier ne doit pas dépasser 5 Mo.'
      )
      return
    }

    onChange(selectedFile)
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        Justificatif
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      {!file ? (
        <label
          className="
            flex cursor-pointer flex-col
            items-center justify-center
            rounded-2xl border-2 border-dashed
            border-slate-200 bg-slate-50
            px-6 py-10 text-center
            transition hover:border-indigo-400
            hover:bg-indigo-50/40
          "
        >
          <div className="rounded-full bg-white p-3 text-indigo-600 shadow-sm">
            <Upload size={22} />
          </div>

          <p className="mt-4 text-sm font-semibold text-slate-700">
            Cliquez pour importer un fichier
          </p>

          <p className="mt-1 text-xs text-slate-400">
            PDF, JPG ou PNG — 5 Mo maximum
          </p>

          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFile}
            className="hidden"
          />
        </label>
      ) : (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600">
              <FileText size={18} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-800">
                {file.name}
              </p>

              <p className="text-xs text-slate-400">
                {formatFileSize(file.size)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChange(null)}
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  )
}

/* =========================================================
   UI COMPONENTS
========================================================= */

function StepIndicator({ currentStep }) {
  const steps = [
    {
      number: 1,
      label: 'Période',
    },
    {
      number: 2,
      label: 'Motif',
    },
    {
      number: 3,
      label: 'Confirmation',
    },
  ]

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center">
        {steps.map((item, index) => (
          <div
            key={item.number}
            className="flex flex-1 items-center"
          >
            <div className="flex items-center gap-2">
              <div
                className={`
                  flex h-9 w-9 shrink-0 items-center
                  justify-center rounded-full text-sm
                  font-bold transition
                  ${
                    currentStep >= item.number
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                  }
                `}
              >
                {currentStep > item.number ? (
                  <Check size={16} />
                ) : (
                  item.number
                )}
              </div>

              <span
                className={`
                  hidden text-sm font-medium sm:block
                  ${
                    currentStep >= item.number
                      ? 'text-slate-900'
                      : 'text-slate-400'
                  }
                `}
              >
                {item.label}
              </span>
            </div>

            {index < steps.length - 1 && (
              <div
                className={`
                  mx-3 h-px flex-1
                  ${
                    currentStep > item.number
                      ? 'bg-indigo-500'
                      : 'bg-slate-200'
                  }
                `}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function SectionHeader({
  icon: Icon,
  title,
  description,
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>
    </div>
  )
}

function InputField({
  label,
  type = 'text',
  value,
  onChange,
  min,
  placeholder,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <input
        type={type}
        value={value}
        min={min}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="
          w-full rounded-xl border border-slate-200
          bg-white px-4 py-3 text-sm text-slate-700
          outline-none transition
          placeholder:text-slate-400
          focus:border-indigo-500
          focus:ring-4 focus:ring-indigo-100
        "
      />
    </div>
  )
}

function PeriodOption({
  label,
  active,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        rounded-xl border p-4 text-left
        transition
        ${
          active
            ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-100'
            : 'border-slate-200 text-slate-600 hover:border-indigo-300'
        }
      `}
    >
      <p className="text-sm font-semibold">
        {label}
      </p>
    </button>
  )
}

function BalanceMini({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-lg font-bold text-slate-800">
        {value}
      </p>
    </div>
  )
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-4 last:border-0 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="break-all text-sm font-semibold text-slate-800 sm:max-w-[60%] sm:text-right">
        {value}
      </span>
    </div>
  )
}

function SuccessState() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <Check size={38} />
        </div>

        <h1 className="mt-6 text-2xl font-bold text-slate-900">
          Demande envoyée !
        </h1>

        <p className="mt-3 text-sm leading-6 text-slate-500">
          Votre demande de congé a bien été enregistrée.
          Elle sera maintenant transmise à votre manager
          pour validation.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/requests"
            className="
              rounded-xl bg-indigo-600
              px-5 py-3 text-sm font-semibold
              text-white transition hover:bg-indigo-700
            "
          >
            Voir mes demandes
          </Link>

          <Link
            to="/dashboard"
            className="
              rounded-xl border border-slate-200
              bg-white px-5 py-3
              text-sm font-semibold text-slate-700
              hover:bg-slate-50
            "
          >
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}

/* =========================================================
   HELPERS
========================================================= */

function uniqueById(items) {
  return items.filter(
    (item, index, array) =>
      index ===
      array.findIndex(
        (other) => other.id === item.id
      )
  )
}

function formatDisplayDate(date) {
  if (!date) return '-'

  const parsed = new Date(`${date}T00:00:00`)

  return parsed.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function formatFileSize(size) {
  if (!size) return '0 Ko'

  return `${(size / 1024 / 1024).toFixed(2)} Mo`
}

function getPeriodLabel(period) {
  const labels = {
    full_day: 'Journée complète',
    morning: 'Matin',
    afternoon: 'Après-midi',
  }

  return labels[period] || period
}

export default NewRequestPage