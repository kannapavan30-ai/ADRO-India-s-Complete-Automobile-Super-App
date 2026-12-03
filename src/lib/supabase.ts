import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Accessory,
  Bike,
  Branch,
  GarageProfile,
  HeroSlide,
  LeadRecord,
  SectionVisibility,
  ShowroomLegacy,
  SitePhones,
} from '../types';
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_PRIMARY_BRANCH,
  DEFAULT_SECTION_VISIBILITY,
  DEFAULT_SHOWROOM_LEGACY,
  DEFAULT_SITE_PHONES,
  SAMPLE_ACCESSORIES,
  SAMPLE_BIKES,
  SAMPLE_GARAGE_PROFILES,
} from '../data/showroomData';
import {
  isAccessoryPubliclyVisible,
  isAccessoryRecord,
  mergeAdminHeroSlides,
  normalizeAccessoryRecord,
  normalizeBikeRecord,
  normalizeBranchRecord,
} from './helpers';

export const SUPABASE_URL = 'https://itmarysfybhcrmvnggyy.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0bWFyeXNmeWJoY3Jtdm5nZ3l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4ODIyOTUsImV4cCI6MjEwOTQ1ODI5NX0.1CaJDVO727VVbMNoh8O9Yx_khb7_TMMCp7UkZEIt9Uc';

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const BIKE_LIGHT_COLUMNS =
  'id,name,brand,category,year,km,engine,hp,price_raw,price,location,badge,fuel,acceleration,tagline,addon_name,addon_price,created_at,fuel_type,displacement_cc,engine_type,max_power,addon_gear_name,addon_gear_price,colorways,warranty_badge,status,bike_category,engine_cc,power_hp,inspection_score,owners,rto,insurance';
const BIKE_CORE_COLUMNS =
  'id,name,brand,category,year,km,engine,hp,price_raw,price,location,badge,fuel,acceleration,tagline,addon_name,addon_price,created_at';

const bikeImageCache = new Map<string, { image_url?: string; gallery_urls?: string[] | string }>();

export async function fetchLiveBikesFromSupabase(): Promise<{
  bikes: Bike[];
  extraAccessories: Accessory[];
  imageIdsToFetch: string[];
}> {
  try {
    let { data, error } = await supabase
      .from('bikes')
      .select(BIKE_LIGHT_COLUMNS)
      .order('created_at', { ascending: false });

    if (error && (error.code === '42703' || String(error.message || '').includes('column'))) {
      const retry = await supabase
        .from('bikes')
        .select(BIKE_CORE_COLUMNS)
        .order('created_at', { ascending: false });
      data = retry.data as any;
      error = retry.error;
    }

    if (error || !Array.isArray(data) || data.length === 0) {
      return { bikes: [...SAMPLE_BIKES], extraAccessories: [], imageIdsToFetch: [] };
    }

    const rawBikes: any[] = [];
    const extraAccessories: Accessory[] = [];

    data.forEach((row: any) => {
      if (isAccessoryRecord(row)) {
        const normAcc = normalizeAccessoryRecord(row);
        if (isAccessoryPubliclyVisible(normAcc)) {
          extraAccessories.push(normAcc);
        }
      } else {
        rawBikes.push(row);
      }
    });

    const bikes = rawBikes.map((r) => {
      const norm = normalizeBikeRecord(r);
      const cached = bikeImageCache.get(norm.id);
      if (cached?.image_url) {
        norm.image_url = cached.image_url;
        norm._imgLoaded = true;
      }
      if (cached?.gallery_urls) {
        norm.gallery_urls = cached.gallery_urls;
        norm._galleryLoaded = true;
      }
      return norm;
    });

    const imageIdsToFetch = bikes
      .filter((b) => !bikeImageCache.get(b.id)?.image_url)
      .map((b) => b.id);

    return {
      bikes: bikes.length > 0 ? bikes : [...SAMPLE_BIKES],
      extraAccessories,
      imageIdsToFetch,
    };
  } catch {
    return { bikes: [...SAMPLE_BIKES], extraAccessories: [], imageIdsToFetch: [] };
  }
}

export async function fetchBikeCoverImagesBatched(
  bikeIds: string[],
  onBatchLoaded: (updates: Record<string, string>) => void
): Promise<void> {
  if (!bikeIds.length) return;
  const BATCH_SIZE = 3;
  const CONCURRENCY = 2;
  const chunks: string[][] = [];
  for (let i = 0; i < bikeIds.length; i += BATCH_SIZE) {
    chunks.push(bikeIds.slice(i, i + BATCH_SIZE));
  }

  for (let i = 0; i < chunks.length; i += CONCURRENCY) {
    const group = chunks.slice(i, i + CONCURRENCY);
    await Promise.all(
      group.map(async (batch) => {
        try {
          let { data, error } = await supabase
            .from('bikes')
            .select('id,image_url,images')
            .in('id', batch);

          if (error && (error.code === '42703' || String(error.message || '').includes('column'))) {
            const retry = await supabase
              .from('bikes')
              .select('id,image_url')
              .in('id', batch);
            data = retry.data as any;
            error = retry.error;
          }

          if (!error && Array.isArray(data)) {
            const updates: Record<string, string> = {};
            data.forEach((row: any) => {
              const id = String(row.id);
              const img = String(
                row.image_url ||
                  (Array.isArray(row.images) && typeof row.images[0] === 'string'
                    ? row.images[0]
                    : '') ||
                  ''
              ).trim();
              const prev = bikeImageCache.get(id) || {};
              bikeImageCache.set(id, { ...prev, image_url: img });
              if (img) updates[id] = img;
            });
            if (Object.keys(updates).length > 0) onBatchLoaded(updates);
          }
        } catch {
          // Non-fatal fallback
        }
      })
    );
  }
}

export async function fetchBikeFullGallery(
  bikeId: string
): Promise<{ image_url?: string; gallery_urls?: string[] | string } | null> {
  try {
    let { data, error } = await supabase
      .from('bikes')
      .select('id,image_url,images,gallery_urls')
      .eq('id', bikeId)
      .maybeSingle();

    if (error && (error.code === '42703' || String(error.message || '').includes('column'))) {
      const retry = await supabase
        .from('bikes')
        .select('id,image_url,gallery_urls')
        .eq('id', bikeId)
        .maybeSingle();
      data = retry.data as any;
      error = retry.error;
    }

    if (!error && data) {
      const prev = bikeImageCache.get(bikeId) || {};
      const rowAny = data as any;
      const firstImg =
        rowAny.image_url ||
        (Array.isArray(rowAny.images) && typeof rowAny.images[0] === 'string' ? rowAny.images[0] : '') ||
        prev.image_url;
      const gallery =
        rowAny.gallery_urls ||
        (Array.isArray(rowAny.images) && rowAny.images.length > 0 ? rowAny.images : undefined) ||
        prev.gallery_urls;
      const next = {
        image_url: firstImg,
        gallery_urls: gallery,
      };
      bikeImageCache.set(bikeId, next);
      return next;
    }
  } catch {
    // Ignore
  }
  return null;
}

export async function fetchLiveAccessoriesFromSupabase(
  extraAccessories: Accessory[] = []
): Promise<Accessory[]> {
  try {
    let { data, error } = await supabase
      .from('accessories')
      .select('*')
      .order('created_at', { ascending: false });

    if (error && (error.code === '57014' || String(error.message || '').includes('timeout'))) {
      const retry = await supabase
        .from('accessories')
        .select(
          'id,title,category,brand,price,stock_count,description,compatibility_models,warranty_badge,is_visible_on_portal,created_at'
        )
        .order('created_at', { ascending: false });
      data = retry.data as any;
      error = retry.error;
    }

    const baseList =
      !error && Array.isArray(data) && data.length > 0
        ? data.map(normalizeAccessoryRecord).filter(isAccessoryPubliclyVisible)
        : [...SAMPLE_ACCESSORIES];

    const merged = [...baseList];
    extraAccessories.forEach((acc) => {
      const exists = merged.some(
        (m) =>
          m.id === acc.id || m.name.trim().toLowerCase() === acc.name.trim().toLowerCase()
      );
      if (!exists) merged.push(acc);
    });
    return merged;
  } catch {
    return [...SAMPLE_ACCESSORIES];
  }
}

export async function fetchLiveBranchesFromSupabase(): Promise<Branch[]> {
  try {
    const { data, error } = await supabase
      .from('branches')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && Array.isArray(data) && data.length > 0) {
      const normalized = data
        .filter((b: any) => String(b.status || 'active').toLowerCase() !== 'inactive')
        .map((b: any, i: number) => normalizeBranchRecord(b, i));
      const seen = new Set<string>();
      const unique = normalized.filter((b) => {
        const key = `${b.branch_name.toLowerCase()}|${b.address.toLowerCase()}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (unique.length > 0) return unique;
    }
  } catch {
    // Fallback
  }
  return [{ ...DEFAULT_PRIMARY_BRANCH }];
}

export async function fetchLiveSiteSettingsFromSupabase(): Promise<{
  phones: SitePhones;
  visibility: SectionVisibility;
  heroSlides: HeroSlide[];
}> {
  const phones: SitePhones = {
    ...DEFAULT_SITE_PHONES,
    sections: { ...DEFAULT_SITE_PHONES.sections },
  };
  const visibility: SectionVisibility = { ...DEFAULT_SECTION_VISIBILITY };
  let heroSlides: HeroSlide[] = [...DEFAULT_HERO_SLIDES];

  try {
    const { data, error } = await supabase.from('site_settings').select('*');
    if (error || !Array.isArray(data)) {
      return { phones, visibility, heroSlides };
    }

    const byKey: Record<string, any> = {};
    data.forEach((r: any) => {
      if (r?.key) byKey[r.key] = r;
    });

    const mergePhoneVal = (val: any) => {
      if (!val || typeof val !== 'object') return;
      if (val.general) phones.general = String(val.general);
      if (val.whatsapp) phones.whatsapp = String(val.whatsapp);
      if (val.rsa) phones.rsa = String(val.rsa);
      if (typeof val.topBannerEnabled === 'boolean') phones.topBannerEnabled = val.topBannerEnabled;
      if (val.topBannerText) phones.topBannerText = String(val.topBannerText);
      if (val.instagramUrl && !String(val.instagramUrl).includes('adarsh_motors9')) {
        phones.instagramUrl = String(val.instagramUrl);
      }
      if (val.whatsappChannelUrl) phones.whatsappChannelUrl = String(val.whatsappChannelUrl);
      if (val.customerSiteUrl) phones.customerSiteUrl = String(val.customerSiteUrl);
      if (val.sections && typeof val.sections === 'object') {
        Object.keys(phones.sections).forEach((k) => {
          const sk = k as keyof SitePhones['sections'];
          if (val.sections[sk]) phones.sections[sk] = String(val.sections[sk]);
        });
      }
    };

    if (byKey.phones?.value) mergePhoneVal(byKey.phones.value);
    if (byKey.general?.value) mergePhoneVal(byKey.general.value);
    if (byKey.global_config?.value) mergePhoneVal(byKey.global_config.value);

    const visRow = byKey.section_visibility?.value || byKey.visibility?.value;
    if (visRow && typeof visRow === 'object') {
      Object.keys(visibility).forEach((k) => {
        const vk = k as keyof SectionVisibility;
        if (typeof visRow[vk] === 'boolean') visibility[vk] = visRow[vk];
      });
    }

    const slideCandidate =
      (Array.isArray(byKey.hero_slides?.value) && byKey.hero_slides.value) ||
      byKey.hero_slides?.hero_slides ||
      byKey.global_config?.hero_slides ||
      byKey.global_config?.value?.heroSlides ||
      byKey.global_config?.value?.hero_slides ||
      [];

    if (Array.isArray(slideCandidate) && slideCandidate.length > 0) {
      heroSlides = mergeAdminHeroSlides(slideCandidate);
    }
  } catch {
    // Fallback
  }

  return { phones, visibility, heroSlides };
}

const SELL_PHOTO_CACHE_KEY = 'adarsh_sell_lead_photos_v1';

function cacheSellLeadExtras(lead: LeadRecord): void {
  try {
    if (lead.photo_previews?.length || lead.ticket_id) {
      const raw = JSON.parse(localStorage.getItem(SELL_PHOTO_CACHE_KEY) || '{}');
      const key = `${lead.phone}_${lead.created_at}`;
      raw[key] = {
        ticket_id: lead.ticket_id,
        photo_previews: lead.photo_previews || [],
      };
      const keys = Object.keys(raw);
      if (keys.length > 40) {
        keys.slice(0, keys.length - 40).forEach((oldKey) => {
          delete raw[oldKey];
        });
      }
      localStorage.setItem(SELL_PHOTO_CACHE_KEY, JSON.stringify(raw));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeSellLeadExtras(rows: LeadRecord[]): LeadRecord[] {
  let extraMap: Record<string, { ticket_id?: string; photo_previews?: string[] }> = {};
  let localLeads: LeadRecord[] = [];
  try {
    extraMap = JSON.parse(localStorage.getItem(SELL_PHOTO_CACHE_KEY) || '{}');
  } catch {
    extraMap = {};
  }
  try {
    localLeads = JSON.parse(localStorage.getItem('adarsh_leads') || '[]');
  } catch {
    localLeads = [];
  }

  const enrichedSupabase = rows.map((row) => {
    const key = `${row.phone}_${row.created_at}`;
    const cached = extraMap[key];
    return {
      ...row,
      ticket_id: row.ticket_id || cached?.ticket_id,
      photo_previews:
        Array.isArray(row.photo_previews) && row.photo_previews.length > 0
          ? row.photo_previews
          : cached?.photo_previews,
    };
  });

  const seen = new Set(enrichedSupabase.map((r) => `${r.phone}_${r.created_at}`));
  const missingLocal = localLeads
    .filter((l) => !seen.has(`${l.phone}_${l.created_at}`))
    .map((l) => {
      const key = `${l.phone}_${l.created_at}`;
      const cached = extraMap[key];
      return {
        ...l,
        ticket_id: l.ticket_id || cached?.ticket_id,
        photo_previews:
          Array.isArray(l.photo_previews) && l.photo_previews.length > 0
            ? l.photo_previews
            : cached?.photo_previews,
      };
    });

  return [...missingLocal, ...enrichedSupabase].sort((a, b) =>
    String(b.created_at || '').localeCompare(String(a.created_at || ''))
  );
}

export async function insertLeadToSupabase(lead: LeadRecord): Promise<void> {
  cacheSellLeadExtras(lead);

  try {
    const { error } = await supabase.from('leads').insert([lead]);
    if (error) {
      // Retry without optional client-extended fields if remote schema lacks them
      const { photo_previews: _ignoredPhotos, ticket_id: _ignoredTicket, ...coreLead } = lead;
      const ticketPrefix = lead.ticket_id ? `[${lead.ticket_id}] ` : '';
      await supabase.from('leads').insert([
        {
          ...coreLead,
          notes: `${ticketPrefix}${coreLead.notes || ''}`.trim() || undefined,
        },
      ]);
    }
  } catch {
    // Fallback local
  }

  try {
    const existing = JSON.parse(localStorage.getItem('adarsh_leads') || '[]');
    existing.unshift(lead);
    localStorage.setItem('adarsh_leads', JSON.stringify(existing.slice(0, 50)));
  } catch {
    // Ignore storage error
  }
}

export function applyLocalTransferOverrides(profile: GarageProfile): GarageProfile {
  try {
    const allOverrides = JSON.parse(localStorage.getItem('adarsh_transfer_overrides') || '{}');
    const phoneOverrides = allOverrides[profile.phone];
    if (!phoneOverrides || !Array.isArray(profile.vehicles)) return profile;

    const vehicles = profile.vehicles.map((v, idx) => {
      const ov =
        phoneOverrides[v.invoice_id] || phoneOverrides[v.id] || phoneOverrides[`idx_${idx}`];
      if (!ov) return v;
      const baseSteps =
        v.transfer?.steps && v.transfer.steps.length === 4
          ? v.transfer.steps
          : [
              { title: 'Dealership Sale Invoice Issued', date: v.delivery_date || '', done: false },
              { title: 'RTO Form 29 & 30 Endorsed', date: '', done: false },
              { title: 'Documents Submitted to RTO', date: '', done: false },
              { title: 'Final RC Dispatched', date: '', done: false },
            ];

      return {
        ...v,
        transfer: {
          ...v.transfer,
          status: ov.status,
          step_idx: ov.step_idx,
          notes: ov.notes ?? v.transfer?.notes ?? '',
          steps: baseSteps.map((st, sIdx) => ({
            ...st,
            done:
              ov.status === 'Completed'
                ? true
                : ov.status === 'Pending'
                ? false
                : sIdx + 1 <= ov.step_idx,
          })),
        },
      };
    });

    return { ...profile, vehicles };
  } catch {
    return profile;
  }
}

export async function loadGarageProfileByPhone(phone: string): Promise<GarageProfile | null> {
  let profile: GarageProfile | null = null;
  try {
    const { data: profData } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (profData) {
      profile = profData as GarageProfile;
    }

    const { data: bikesData } = await supabase
      .from('user_bikes')
      .select('*')
      .eq('user_phone', phone);

    if (profile && Array.isArray(bikesData) && bikesData.length > 0) {
      profile.vehicles = (profile.vehicles || []).map((pv, idx) => {
        const dbMatch =
          bikesData.find(
            (b: any) =>
              (b.invoice_id && pv.invoice_id && b.invoice_id === pv.invoice_id) ||
              b.name === pv.name
          ) || bikesData[idx];
        if (!dbMatch) return pv;
        return {
          ...pv,
          db_id: (dbMatch as any).id,
          transfer: {
            ...(pv.transfer || {
              status: 'In Progress',
              step_idx: 2,
              steps: [
                { title: 'Dealership Sale Invoice Issued', date: pv.delivery_date || '', done: true },
                { title: 'RTO Form 29 & 30 Endorsed', date: '', done: true },
                { title: 'Documents Submitted to RTO', date: '', done: false },
                { title: 'Final RC Dispatched', date: '', done: false },
              ],
              notes: '',
            }),
            status: (dbMatch as any).transfer_status || pv.transfer?.status || 'In Progress',
            step_idx: (dbMatch as any).transfer_step_idx || pv.transfer?.step_idx || 2,
            notes:
              (dbMatch as any).transfer_notes !== undefined
                ? (dbMatch as any).transfer_notes
                : pv.transfer?.notes || '',
          },
        };
      });
    }
  } catch {
    // Fallback
  }

  if (!profile && SAMPLE_GARAGE_PROFILES[phone]) {
    profile = JSON.parse(JSON.stringify(SAMPLE_GARAGE_PROFILES[phone]));
  }

  return profile ? applyLocalTransferOverrides(profile) : null;
}

const LEGACY_CACHE_KEY = 'adarsh_showroom_legacy_v1';

export function normalizeShowroomLegacy(raw: any): ShowroomLegacy {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SHOWROOM_LEGACY };
  const pick = (v: any, fallback: string) =>
    typeof v === 'string' && v.trim().length > 0 ? v.trim() : fallback;

  return {
    id: 1,
    badge_text: pick(raw.badge_text ?? raw.badge, DEFAULT_SHOWROOM_LEGACY.badge_text),
    headline: pick(raw.headline ?? raw.title, DEFAULT_SHOWROOM_LEGACY.headline),
    description: pick(raw.description ?? raw.about_text, DEFAULT_SHOWROOM_LEGACY.description)
      .replace(/\bAlmost\s+(?=25\+?)/gi, '')
      .replace(/\bOver\s+(?=50,000\+)/gi, ''),
    club_title: pick(raw.club_title, DEFAULT_SHOWROOM_LEGACY.club_title),
    club_subtitle: pick(raw.club_subtitle ?? raw.club_description, DEFAULT_SHOWROOM_LEGACY.club_subtitle),
    stat1_value: pick(raw.stat1_value ?? raw.stat_1_value, DEFAULT_SHOWROOM_LEGACY.stat1_value),
    stat1_label: pick(raw.stat1_label ?? raw.stat_1_label, DEFAULT_SHOWROOM_LEGACY.stat1_label),
    stat1_detail: pick(raw.stat1_detail ?? raw.stat_1_detail, DEFAULT_SHOWROOM_LEGACY.stat1_detail),
    stat2_value: pick(raw.stat2_value ?? raw.stat_2_value, DEFAULT_SHOWROOM_LEGACY.stat2_value),
    stat2_label: pick(raw.stat2_label ?? raw.stat_2_label, DEFAULT_SHOWROOM_LEGACY.stat2_label),
    stat2_detail: pick(raw.stat2_detail ?? raw.stat_2_detail, DEFAULT_SHOWROOM_LEGACY.stat2_detail),
    stat3_value: pick(raw.stat3_value ?? raw.stat_3_value, DEFAULT_SHOWROOM_LEGACY.stat3_value),
    stat3_label: pick(raw.stat3_label ?? raw.stat_3_label, DEFAULT_SHOWROOM_LEGACY.stat3_label),
    stat3_detail: pick(raw.stat3_detail ?? raw.stat_3_detail, DEFAULT_SHOWROOM_LEGACY.stat3_detail),
    stat4_value: pick(raw.stat4_value ?? raw.stat_4_value, DEFAULT_SHOWROOM_LEGACY.stat4_value),
    stat4_label: pick(raw.stat4_label ?? raw.stat_4_label, DEFAULT_SHOWROOM_LEGACY.stat4_label),
    stat4_detail: pick(raw.stat4_detail ?? raw.stat_4_detail, DEFAULT_SHOWROOM_LEGACY.stat4_detail),
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : undefined,
  };
}

export async function fetchShowroomLegacyFromSupabase(): Promise<ShowroomLegacy> {
  try {
    const { data, error } = await supabase
      .from('showroom_legacy')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (!error && data) {
      const normalized = normalizeShowroomLegacy(data);
      try {
        localStorage.setItem(LEGACY_CACHE_KEY, JSON.stringify(normalized));
      } catch {
        // Ignore storage error
      }
      return normalized;
    }

    // Secondary check: site_settings row 'showroom_legacy' if showroom_legacy table isn't created yet
    const { data: settingsRow } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'showroom_legacy')
      .maybeSingle();

    if (settingsRow?.value) {
      return normalizeShowroomLegacy(settingsRow.value);
    }
  } catch {
    // Offline fallback below
  }

  try {
    const cached = localStorage.getItem(LEGACY_CACHE_KEY);
    if (cached) {
      return normalizeShowroomLegacy(JSON.parse(cached));
    }
  } catch {
    // Ignore
  }

  return { ...DEFAULT_SHOWROOM_LEGACY };
}

export async function saveShowroomLegacyToSupabase(
  input: ShowroomLegacy
): Promise<{
  legacy: ShowroomLegacy;
  source: 'showroom_legacy' | 'site_settings' | 'local';
  error: string | null;
}> {
  const payload: ShowroomLegacy = {
    ...normalizeShowroomLegacy(input),
    id: 1,
    updated_at: new Date().toISOString(),
  };

  try {
    localStorage.setItem(LEGACY_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage error
  }

  try {
    const { data, error } = await supabase
      .from('showroom_legacy')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .maybeSingle();

    if (!error) {
      const saved = data ? normalizeShowroomLegacy(data) : payload;
      try {
        localStorage.setItem(LEGACY_CACHE_KEY, JSON.stringify(saved));
      } catch {
        // Ignore
      }
      return { legacy: saved, source: 'showroom_legacy', error: null };
    }

    // Fallback to site_settings table if showroom_legacy table is missing or read-only
    const { error: settingsErr } = await supabase
      .from('site_settings')
      .upsert({ key: 'showroom_legacy', value: payload }, { onConflict: 'key' });

    if (!settingsErr) {
      return { legacy: payload, source: 'site_settings', error: error.message };
    }

    return { legacy: payload, source: 'local', error: error.message };
  } catch (err: any) {
    return {
      legacy: payload,
      source: 'local',
      error: String(err?.message || 'Network unavailable'),
    };
  }
}
