import { FileCheck2, UploadCloud } from 'lucide-react';
import { useEffect, useState } from 'react';
import { extractErrorMessage } from '../api/client';
import { providersApi } from '../api/endpoints';
import { AppShell } from '../components/AppShell';
import { VerificationBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PAKISTAN_AREAS, PAKISTAN_CITIES } from '../utils/format';

const ALL_CATEGORIES = [
  'Home Services',
  'Health & Wellness',
  'Bills & Errands',
  'Tutoring',
];

export function VerificationPage() {
  const { setProviderProfile } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('Karachi');
  const [experienceYears, setExperienceYears] = useState(2);
  const [categories, setCategories] = useState(['Home Services']);
  const [areas, setAreas] = useState(['DHA Phase 6']);
  const [files, setFiles] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    providersApi
      .getMe()
      .then((p) => {
        setProfile(p);
        setBusinessName(p.businessName);
        setBio(p.bio || '');
        setCity(p.city || 'Karachi');
        setExperienceYears(p.experienceYears || 2);
        setCategories(p.categories?.length ? p.categories : ['Home Services']);
        setAreas(p.areas?.length ? p.areas : ['DHA Phase 6']);
      })
      .catch((err) => {
        showToast('Failed to load provider profile', extractErrorMessage(err), 'error');
      });
  }, [showToast]);

  const toggleCategory = (cat) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleArea = (area) => {
    setAreas((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('businessName', businessName);
      formData.append('bio', bio);
      formData.append('city', city);
      formData.append('experienceYears', String(experienceYears));
      formData.append('categories', categories.join(','));
      formData.append('areas', areas.join(','));
      if (files) {
        Array.from(files).forEach((f) => formData.append('documents', f));
      }

      const res = await providersApi.submitApplication(formData);
      setProfile(res.providerProfile);
      setProviderProfile(res.providerProfile);
      setFiles(null);
      showToast('Application Saved', res.message, 'success');
    } catch (err) {
      showToast('Submission failed', extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Provider Onboarding & Verification"
      subtitle="Upload CNIC or trade license credentials (JPEG, PNG, PDF) via Multer for Verified badge approval"
    >
      <div className="max-w-3xl space-y-6">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 border border-[#ECECF4] space-y-5"
        >
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F0F1F6]">
            <div>
              <h2 className="text-base font-bold text-[#030229]">Verification Profile</h2>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Admins inspect your credentials before awarding the Sahulat Verified badge.
              </p>
            </div>
            {profile && <VerificationBadge status={profile.verificationStatus} />}
          </div>

          {profile?.verificationStatus === 'rejected' && profile.rejectionReason && (
            <div className="rounded-xl bg-[#FEECEC] px-4 py-3 text-xs text-[#DC2626]">
              <strong>Rejection Reason:</strong> {profile.rejectionReason}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">
                Business / Trade Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">
                Years of Experience
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#030229] mb-1">
              Professional Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Certifications, tools, and specialties..."
              className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">Primary City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#030229]"
              >
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#030229] mb-1">
                Service Categories
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                      categories.includes(cat)
                        ? 'bg-[#605BFF] text-white'
                        : 'bg-[#F4F5F7] text-[#4B5563]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#030229] mb-1.5">
              Service Areas Covered
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PAKISTAN_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => toggleArea(area)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                    areas.includes(area)
                      ? 'bg-[#605BFF] text-white'
                      : 'bg-[#F4F5F7] text-[#4B5563]'
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#030229] mb-1.5">
              Upload CNIC / Trade License (JPEG, PNG, PDF — Max 5MB each)
            </label>
            <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D1D5DB] bg-[#FAFAFC] p-6 cursor-pointer hover:border-[#605BFF] transition-colors">
              <UploadCloud className="w-7 h-7 text-[#605BFF] mb-2" />
              <span className="text-xs font-semibold text-[#030229]">
                {files && files.length > 0
                  ? `${files.length} file(s) selected`
                  : 'Click to select verification documents'}
              </span>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={(e) => setFiles(e.target.files)}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-[#605BFF] hover:bg-[#4E49E6] text-white text-xs font-semibold transition-colors"
          >
            {submitting ? 'Uploading...' : 'Submit Verification Application'}
          </button>
        </form>

        {profile && profile.documents.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-[#ECECF4] space-y-3">
            <h3 className="text-sm font-bold text-[#030229]">Uploaded Documents</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.documents.map((doc) => (
                <button
                  key={doc._id}
                  type="button"
                  onClick={() =>
                    setPreviewDoc({ url: doc.url, name: doc.originalName, mime: doc.mimeType })
                  }
                  className="rounded-xl bg-[#F7F7FB] p-3 flex items-center gap-3 hover:bg-[#F0EFFB] transition-colors text-left"
                >
                  <FileCheck2 className="w-5 h-5 text-[#605BFF] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#030229] truncate">
                      {doc.originalName}
                    </p>
                    <p className="text-[11px] text-[#6B7280]">{doc.mimeType}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl border border-[#ECECF4] max-w-2xl w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-[#030229] truncate">{previewDoc.name}</p>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-3 py-1 rounded-lg bg-[#F4F5F7] text-xs font-semibold text-[#030229]"
              >
                Close
              </button>
            </div>
            {previewDoc.mime === 'application/pdf' ? (
              <iframe
                src={previewDoc.url}
                title={previewDoc.name}
                className="w-full h-96 rounded-xl border border-[#ECECF4]"
              />
            ) : (
              <img
                src={previewDoc.url}
                alt={previewDoc.name}
                className="w-full max-h-96 object-contain rounded-xl bg-[#F7F7FB]"
              />
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
