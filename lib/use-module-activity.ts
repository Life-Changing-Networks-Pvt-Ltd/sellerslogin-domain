'use client'
import { useEffect, useRef } from 'react'

// Keep this allowlist in sync with backend services/vendor-activity/module-policy.js.
// Never collect input values, arbitrary text, complete URLs or dynamic IDs.
const ROUTE_SEGMENTS = new Set(`account activity-reports add agents ai ai-agents ai-voice-marketing all analysis analytics analytics-overview api apps article audience audiences automation automations billing bills bing blocked blocked-future-emails blocked-numbers book book-vehicle bounced bounces branches breadcrumb broadcast broadcast-history broadcasts business-info buy-credits buy-phone-number call-centre-click-to-call call-history call-logs call-masking-ivr call-recordings call-usage calls campaign campaign-analytics campaign-manager campaigns cancelled cashiers chat chats clone complaints-suppressions completed compose configuration configure-call-routing connect-domain contact contact-update contacts contactusagedashboard conversations conversion-revenue courier create create-email creative-content credit-activity credits customers dashboard dashboard-settings dedicated-ip delhivery deliverability delivery delivery-system detail details device-location dns dns-records documents domain domain-health domains draft drafts drip edit editor email email-builder email-logs email-marketing email-opened-clicked event event-email-templates facebook failed faq fblead-automation-report flows follow-up food forms forwarding general google-indexing google-verification groups help history home html-editor imported-customers inbound inbox inquiries integrations interest inventory invoices issues ivr keywords knowledge-training lead-assignments leads list lists llms llms-full local-business logs low mail manage manager manual manual-list map menu message-usage messages my-domains my-mails nameservers needs-attention new new-leads notifications number-routing numbers offer offers ondc online-store order orders organization outbound outbox overview page-speed past payments pending performance person phone-numbers pickup plan plans pos prefilled pricing pricing-usage product product-studio products profile rate-calculator rates ready-made recordings renewals replies report-dripcampaign reports reservations restaurant returns review reviews robots routing sales-channels schedule scheduled schema search segments selected-contacts sellerslogin sellerslogin-seo-shopping sender senders sent seo seo-dashboard seo-files service settings settings-general setup shadowfax share shipment shipments shipping-and-returns simple-editor single-messages sip-trunks sitemap smtp spam staff status store-quality subscribers subscription support suppressions tables team-users template template-usage templates time-analytics total-usage tracking transfers trash triggers unsubscribed unsubscribes update usage usage-dashboard usagedashboard user-activity user-activity-reports user-engagement user-management user-management-dashboard velocity vendors video-assets virtual-numbers voice voice-library voice-marketing waiters wallet warehouses webhook-events webhooks website website-editor websites whatsapp whatsapp-flows whatsapp-management whatsapp-marketing window`.split(/\s+/));
const CONTROL_LABELS = new Set(`24-hour window|account|activity|add|add branch|add contact|add customer|add domain|add files|add item|add menu item|add number|add product|add record|add template|add warehouse|agent reports|ai agent|ai agents|ai voice marketing|all agents|all campaigns|all segment|all segments|analytics|analytics & reporting|apply|apply filters|approve|audience|automation|automations|back|billing / credits|billing & credits|bing webmaster|blocked|blocked contacts|book shipment|book vehicle|bounces|broadcast report|broadcasts|buy credits|buy domain|buy new domain|buy phone number|buy virtual number|call|call centre click to call|call logs|call masking|call masking ivr|call routing|call usage|campaign analytics|campaign manager|campaign performance|campaigns|cancel|check availability|checkout|clear all|clear filters|close|close dialog|close menu|collapse sidebar|complaints|compose email|configure call routing|confirm|connect|connect your domain|contact analytics|contacts|continue|conversion and revenue|copy|copy xml|courier list|create|create ai agent|create broadcast|create campaign|create contact|create drip campaign|create new segments|create order|create segment|create shipment|create template|create your email|credit activity|credit packs|dashboard|dedicated ip|delete|deliverability|deliverability metrics|delivery|delivery dashboard|device and location|disable|disconnect|dns management|dns records|documents & verification|domain dashboard|domain forwarding|domain health|domain transfer|domain transfers|download|download invoice|download sitemap|draft|drip campaigns|edit|email builder|email marketing|enable|end call|expand sidebar|export|facebook|facebook automation|facebook lead automation|filter|flows|generate report|generate sitemap|google verification|home|import|imported customers|inbox|interest lists|invite users|invoices|knowledge training|lead assignments|lead forms|leads|logout|manage|manage apps|manage contacts|manage dns|manage templates|manual orders|manual shipment|map agent|mark all as read|mark as read|message usage|meta status|my domains|nameservers & security|new agent|new broadcast|new campaign|next|notifications|open|open menu|opens and clicks|orders & billing|outbox|overview|page speed insights|pause|pay now|payments|plans|pre-filled text|preview|previous|pricing usage|print|profile|publish|ready made segments|ready-made segments|recharge|refresh|regenerate sitemap|register domain|reject|remove|renew|renewals|reports|reset|resolve|resume|retry|robots.txt|save|save changes|save record|save sitemap|schedule|search|search & buy domain|search domains|segmentation|segments|select|select all|send|send campaign|send message|send test|sent|seo dashboard|seo shopping tools|settings|setup dns records|sidebar toggle|sign out|single message report|single messages|sip trunks|sitemap|spam|start|start call|stop|submit|subscriptions|suppressions|team activity|template usage|templates|test|time analytics|toggle menu|toggle sidebar|total usage|track shipment|tracking|transfer|trash|unpublish|unsubscribes|update|upload|upload csv|upload image|usage|user engagement|user management|vendors|verify|view|view details|view xml|voice library|voice marketing|wallets|warehouses|webhook and api|webhook events|whatsapp flow report|whatsapp flows|whatsapp marketing`.split('|'));
const routePath = (value: string): string | null => {
  if (!value.startsWith('/') || value.startsWith('//') || /[?#\\]/.test(value) ||
      /^\/(?:admin(?:[-/]|$)|auth(?:\/|$)|login(?:\/|$)|sign-in(?:\/|$)|sign-up(?:\/|$)|register(?:\/|$)|reset-password(?:\/|$)|w(?:\/|$))/i.test(value)) return null
  return '/' + value.split('/').filter(Boolean).slice(0, 12).map(part => ROUTE_SEGMENTS.has(part.toLowerCase()) ? part.toLowerCase() : ':item').join('/')
}

export type ActivityModule = 'domain' | 'delivery' | 'email' | 'whatsapp' | 'voice' | 'seo' | 'food' | 'ondc'
export function useModuleActivity(module: ActivityModule | '', token: string | null | undefined, pathname: string, apiBase: string) {
  const lastVisit = useRef('')
  const previousClick = useRef({ key: '', at: 0 })
  useEffect(() => {
    if (!module || !token) { lastVisit.current = ''; return }
    const path = routePath(pathname)
    if (!path || !apiBase) return
    const base = apiBase.replace(/\/+$/, '').replace(/\/api$/, '/api/v1')
    const endpoint = base.endsWith('/v1') ? base + '/vendor/dashboard/module-activity' : base + '/v1/vendor/dashboard/module-activity'
    const send = (data: Record<string, string>) => {
      void fetch(endpoint, {
        method: 'POST', keepalive: true, credentials: 'omit',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ module, path, ...data }),
      }).catch(() => { /* Monitoring never interrupts dashboard use. */ })
    }
    const visitKey = module + '|' + token + '|' + base + '|' + pathname
    if (visitKey !== lastVisit.current) {
      lastVisit.current = visitKey
      send({ kind: 'visit' })
    }
    const record = (event: Event, pointerOnly = false) => {
      if (!event.isTrusted || !(event.target instanceof Element)) return
      const element = event.target.closest('button,a,input,select,textarea,label,[role=button],[role=menuitem],[role=tab],[role=switch],[role=checkbox],[role=radio],[role=combobox],[data-vendor-activity],[data-slot=card]')
      if (pointerOnly && !element?.matches('[aria-haspopup],[role=combobox]')) return
      if (event.target.closest('[disabled],[aria-disabled=true],[data-disabled],[data-no-activity],input[type=password],[contenteditable=true]')) return
      const role = element?.getAttribute('role') || ''
      const tag = element?.tagName.toLowerCase() || ''
      const type = element?.getAttribute('type') || ''
      const sidebar = Boolean(element?.closest('aside,nav,[data-sidebar],[data-slot=sidebar]'))
      const control = sidebar ? 'sidebar' : role === 'tab' ? 'tab' : role === 'menuitem' ? 'menu' : role === 'switch' ? 'toggle' : role === 'checkbox' || type === 'checkbox' ? 'checkbox' : role === 'radio' || type === 'radio' ? 'radio' : role === 'combobox' || tag === 'select' ? 'select' : tag === 'input' || tag === 'textarea' ? 'field' : tag === 'a' ? 'link' : tag === 'button' || role === 'button' ? 'button' : element ? 'control' : 'click'
      let target = ''
      const href = element?.getAttribute('href')
      if (href && !href.startsWith('#')) {
        try {
          const url = new URL(href, window.location.origin)
          if (url.origin === window.location.origin) target = routePath(url.pathname) || ''
        } catch { /* Invalid URLs are ignored. */ }
      }
      const rawLabel = control === 'field' ? '' : (element?.getAttribute('aria-label') || element?.getAttribute('title') || element?.textContent || '').trim().replace(/\s+/g, ' ').toLowerCase()
      const label = CONTROL_LABELS.has(rawLabel) ? rawLabel : ''
      const key = [module, path, control, target, label].join('|')
      const now = Date.now()
      if (previousClick.current.key === key && now - previousClick.current.at < 250) return
      previousClick.current = { key, at: now }
      send({ kind: 'click', control, label, target })
    }
    const onClick = (event: MouseEvent) => record(event)
    const onPointer = (event: PointerEvent) => { if (event.button === 0) record(event, true) }
    const onKey = (event: KeyboardEvent) => { if (!event.repeat && ['Enter', ' ', 'ArrowDown'].includes(event.key)) record(event, true) }
    document.addEventListener('click', onClick, true)
    document.addEventListener('pointerdown', onPointer, true)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      document.removeEventListener('pointerdown', onPointer, true)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [module, token, pathname, apiBase])
}

