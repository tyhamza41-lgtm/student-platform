import { BrandMark } from '../../../components/navigation'

function AuthVisualShell({ children, footer = null, compact = false }) {
  return (
    <div className="nexus-auth-page relative isolate flex min-h-[calc(100vh-1px)] items-center justify-center overflow-hidden px-4 py-6 sm:px-6">
      <div aria-hidden="true" className="nexus-auth-decoration absolute inset-0 overflow-hidden" />

      <section
        className={[
          'nexus-auth-card relative z-10 w-full overflow-hidden rounded-[24px] border',
          compact ? 'max-w-[920px]' : 'max-w-[430px]',
        ].join(' ')}
      >
        <div className="nexus-auth-accent absolute right-0 top-0 h-1 w-full" />
        <div className="relative z-10 px-6 pb-7 pt-7 sm:px-9 sm:pb-8 sm:pt-8">
          <div className="mb-6 flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="nexus-brand-wordmark text-lg font-black italic leading-none tracking-tight">
                <span className="text-emerald-600">N</span>
                <span>EXUS</span>
              </p>
              <p className="nexus-auth-pro mt-1 text-[10px] font-semibold uppercase tracking-[0.18em]">PRO</p>
            </div>
          </div>
          {children}
        </div>
        {footer && (
          <div className="nexus-auth-footer relative z-10 border-t px-6 py-4 text-center text-sm sm:px-10">
            {footer}
          </div>
        )}
      </section>
    </div>
  )
}

export default AuthVisualShell
