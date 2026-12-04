import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Clock,
  Edit3,
  Heart,
  Layers,
  MapPin,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { fetchProjectDetail } from '../services/dataService';
import type { Project, ProjectAlbum, ProjectComment } from '../types';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { formatPriceLabel } from '../components/ProjectCard';

export function ProjectDetailsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [album, setAlbum] = useState<ProjectAlbum | null>(null);
  const [comments, setComments] = useState<ProjectComment[]>([]);
  const [liked, setLiked] = useState(false);
  const [favourited, setFavourited] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  usePageTitle(project ? project.title : 'Project Details');

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);
    fetchProjectDetail(projectId).then((data) => {
      setProject(data.project);
      setAlbum(data.album);
      setLoading(false);
    });

    apiRequest<{ comments: ProjectComment[] }>(`/public/projects/${projectId}/comments`)
      .then((res) => setComments(res.comments || []))
      .catch(() => setComments([]));
  }, [projectId]);

  useEffect(() => {
    if (!projectId || !user) return;
    apiRequest<{ liked: boolean; favourited: boolean; rating: number | null }>(
      `/client/projects/${projectId}/my-interaction`
    )
      .then((res) => {
        setLiked(res.liked);
        setFavourited(res.favourited);
        if (res.rating) setUserRating(res.rating);
      })
      .catch(() => {});
  }, [projectId, user]);

  function requireAuth(): boolean {
    if (!user) {
      navigate(`/login?redirect=/projects/${projectId}`);
      return false;
    }
    return true;
  }

  async function handleLike() {
    if (!requireAuth() || !projectId || !project) return;
    try {
      const res = await apiRequest<{ liked: boolean; likeCount: number }>(
        `/client/projects/${projectId}/like`,
        { method: 'POST' }
      );
      setLiked(res.liked);
      setProject({ ...project, likeCount: res.likeCount });
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to update like.');
    }
  }

  async function handleFavourite() {
    if (!requireAuth() || !projectId) return;
    try {
      const res = await apiRequest<{ favourited: boolean }>(
        `/client/projects/${projectId}/favourite`,
        { method: 'POST' }
      );
      setFavourited(res.favourited);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to update favourite.');
    }
  }

  async function handleRate(stars: number) {
    if (!requireAuth() || !projectId || !project) return;
    try {
      const res = await apiRequest<{ averageRating: number; ratingCount: number }>(
        `/client/projects/${projectId}/rate`,
        { method: 'POST', body: JSON.stringify({ rating: stars }) }
      );
      setUserRating(stars);
      setProject({
        ...project,
        averageRating: res.averageRating,
        ratingCount: res.ratingCount,
      });
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to submit rating.');
    }
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!requireAuth() || !projectId || !newComment.trim()) return;
    try {
      const created = await apiRequest<ProjectComment>(`/client/projects/${projectId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ comment: newComment.trim() }),
      });
      setComments((prev) => [created, ...prev]);
      setNewComment('');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to post comment.');
    }
  }

  async function handleUpdateComment(commentId: string) {
    if (!editingText.trim()) return;
    try {
      const updated = await apiRequest<ProjectComment>(`/client/comments/${commentId}`, {
        method: 'PUT',
        body: JSON.stringify({ comment: editingText.trim() }),
      });
      setComments((prev) => prev.map((c) => (c.commentId === commentId ? updated : c)));
      setEditingCommentId(null);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to edit comment.');
    }
  }

  async function handleDeleteComment(commentId: string) {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await apiRequest(`/client/comments/${commentId}`, { method: 'DELETE' });
      setComments((prev) => prev.filter((c) => c.commentId !== commentId));
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to delete comment.');
    }
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share && project) {
      try {
        await navigator.share({
          title: `${project.title} | JM INTERIOR`,
          text: project.description,
          url,
        });
        return;
      } catch {
        // fallback
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="h-96 animate-pulse rounded-2xl bg-[#F2EDE4]" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#2C2520]">Project Not Found</h1>
        <Link
          to="/projects"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#8B6F47]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects
        </Link>
      </div>
    );
  }

  const beforeImg = album?.beforeImages?.[0];
  const afterImg = album?.afterImages?.[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 animate-fade-in">
      <Link
        to="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E655E] hover:text-[#8B6F47]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      {/* Header & Cover */}
      <div className="mt-5 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[#E6DDD0] bg-[#F2EDE4]">
            <img
              src={project.coverImage}
              alt={project.title}
              className="aspect-[16/11] w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#F2EDE4] px-3 py-1 text-xs font-semibold text-[#5C472B]">
                {project.categoryName || project.categoryId}
              </span>
              {project.isDemo && (
                <span className="rounded-full bg-[#8B6F47] px-3 py-1 text-xs font-medium text-white">
                  Sample Showcase
                </span>
              )}
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-[#2C2520] sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#6E655E]">
              <MapPin className="h-4 w-4 text-[#8B6F47]" />
              {project.location || `${project.city}, ${project.state}`}
            </p>

            {/* Public Price Box */}
            <div className="mt-5 rounded-xl border border-[#E6DDD0] bg-white p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E655E]">
                Project Estimate (Public Pricing)
              </span>
              <p className="mt-1 font-serif text-2xl font-bold text-[#5C472B]">
                {formatPriceLabel(project.price, project.priceType)}
              </p>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#6E655E]">{project.description}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#F2EDE4]/70 p-3">
                <span className="flex items-center gap-1.5 font-semibold text-[#2C2520]">
                  <Clock className="h-3.5 w-3.5 text-[#8B6F47]" /> Duration
                </span>
                <p className="mt-1 text-[#6E655E]">{project.duration || '4-6 Weeks'}</p>
              </div>
              <div className="rounded-xl bg-[#F2EDE4]/70 p-3">
                <span className="flex items-center gap-1.5 font-semibold text-[#2C2520]">
                  <Calendar className="h-3.5 w-3.5 text-[#8B6F47]" /> Completed
                </span>
                <p className="mt-1 text-[#6E655E]">{project.completionDate || 'Recent'}</p>
              </div>
            </div>

            {project.materials?.length > 0 && (
              <div className="mt-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#2C2520] mb-2">
                  <Layers className="h-3.5 w-3.5 text-[#8B6F47]" /> Materials Used
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {project.materials.map((mat) => (
                    <span
                      key={mat}
                      className="rounded-md border border-[#E6DDD0] bg-white px-2.5 py-1 text-xs text-[#6E655E]"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-[#E6DDD0] pt-4">
            <button
              type="button"
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                liked
                  ? 'border-rose-300 bg-rose-50 text-rose-700'
                  : 'border-[#E6DDD0] bg-white text-[#2C2520] hover:border-[#8B6F47]'
              }`}
            >
              <Heart className={`h-4 w-4 ${liked ? 'fill-rose-500 text-rose-500' : ''}`} />
              {project.likeCount ?? 0}
            </button>

            <button
              type="button"
              onClick={handleFavourite}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                favourited
                  ? 'border-[#8B6F47] bg-[#F2EDE4] text-[#5C472B]'
                  : 'border-[#E6DDD0] bg-white text-[#2C2520] hover:border-[#8B6F47]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${favourited ? 'fill-[#8B6F47] text-[#8B6F47]' : ''}`} />
              {favourited ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#2C2520] hover:border-[#8B6F47]"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
              {copied ? 'Link Copied' : 'Share'}
            </button>

            <Link
              to={`/book-appointment?service=${encodeURIComponent(project.categoryName || 'Interior Design')}`}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#8B6F47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5C472B]"
            >
              Book Similar Design
            </Link>
          </div>

          {statusMsg && (
            <p className="text-xs text-rose-600">{statusMsg}</p>
          )}
        </div>
      </div>

      {/* Before & After Interactive Album */}
      {beforeImg && afterImg && (
        <section className="mt-14 rounded-2xl border border-[#E6DDD0] bg-white p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520] mb-4">
            Before & After Transformation
          </h2>
          <BeforeAfterSlider
            beforeUrl={beforeImg.url}
            afterUrl={afterImg.url}
            beforeCaption={beforeImg.caption}
            afterCaption={afterImg.caption}
          />
        </section>
      )}

      {/* Additional Album Photos */}
      {album && (album.additionalImages?.length > 0 || album.afterImages?.length > 1) && (
        <section className="mt-10">
          <h2 className="font-serif text-2xl font-semibold text-[#2C2520] mb-4">Project Album</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...(album.afterImages || []), ...(album.additionalImages || [])].map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-xl border border-[#E6DDD0] bg-white"
              >
                <img
                  src={img.url}
                  alt={img.caption || project.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                {img.caption && <p className="p-3 text-xs text-[#6E655E]">{img.caption}</p>}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Ratings & Comments */}
      <section className="mt-14 grid gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 lg:col-span-4 h-fit">
          <h3 className="font-serif text-xl font-semibold text-[#2C2520]">Client Rating</h3>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-bold text-[#5C472B]">
              {project.averageRating ? project.averageRating.toFixed(1) : '—'}
            </span>
            <span className="text-xs text-[#6E655E]">
              ({project.ratingCount ?? 0} ratings)
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-[#2C2520]">
            {user ? 'Your Rating (click to rate):' : 'Login with mobile OTP to rate this project:'}
          </p>
          <div className="mt-2 flex gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => handleRate(star)}
                className="p-1 transition-transform hover:scale-110"
                aria-label={`Rate ${star} stars`}
              >
                <Star
                  className={`h-6 w-6 ${
                    star <= userRating
                      ? 'fill-[#C4A47C] text-[#C4A47C]'
                      : 'text-[#E6DDD0] hover:text-[#C4A47C]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6DDD0] bg-white p-6 lg:col-span-8">
          <h3 className="font-serif text-xl font-semibold text-[#2C2520]">
            Comments ({comments.length})
          </h3>

          <form onSubmit={handleAddComment} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={user ? 'Share your thoughts on this project...' : 'Login to leave a comment...'}
              className="flex-1 rounded-xl border border-[#E6DDD0] bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#8B6F47] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#8B6F47] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#5C472B]"
            >
              Post
            </button>
          </form>

          <div className="mt-6 space-y-4">
            {comments.length === 0 ? (
              <p className="text-sm text-[#6E655E]">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map((c) => {
                const canModify = user && (user.uid === c.clientId || isAdmin);
                return (
                  <div
                    key={c.commentId}
                    className="rounded-xl border border-[#F2EDE4] bg-[#FAF8F5] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#2C2520]">{c.clientName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-[#6E655E]">
                          {c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : ''}
                        </span>
                        {canModify && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCommentId(c.commentId);
                                setEditingText(c.comment);
                              }}
                              className="text-[#6E655E] hover:text-[#8B6F47]"
                              aria-label="Edit comment"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c.commentId)}
                              className="text-[#6E655E] hover:text-rose-600"
                              aria-label="Delete comment"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {editingCommentId === c.commentId ? (
                      <div className="mt-2 flex gap-2">
                        <input
                          type="text"
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="flex-1 rounded-lg border border-[#E6DDD0] bg-white px-3 py-1.5 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateComment(c.commentId)}
                          className="rounded-lg bg-[#8B6F47] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCommentId(null)}
                          className="rounded-lg border border-[#E6DDD0] px-3 py-1.5 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <p className="mt-1.5 text-sm text-[#2C2520]">{c.comment}</p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
