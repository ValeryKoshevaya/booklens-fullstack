import {
  Settings,
  Calendar,
  BookOpen,
  Heart,
  Award,
  TrendingUp,
  Edit3,
  Trash2,
  Lock,
} from "lucide-react";
import { useEffect, useMemo, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";

import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";

import type { Book, Profile } from "../api";
import {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  fetchBooks,
} from "../api";
import { AuthContext } from "../context/AuthContext";

export function BookLoversProfileScreen() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // edit profile state
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [editError, setEditError] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  // change password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  // delete account state
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [p, b] = await Promise.all([getProfile(), fetchBooks()]);
        setProfile(p);
        setBooks(b);
      } catch (e) {
        console.error("Failed to load profile or books", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  // підготовка даних для статистики
  const totalBooks = books.length;
  const favoriteBooks = books.filter((b) => b.is_favorite).length;

  const readingDaysCount = useMemo(() => {
    const dates = new Set<string>();
    books.forEach((b) => {
      if (b.created_at) {
        const d = new Date(b.created_at);
        const key = d.toISOString().slice(0, 10);
        dates.add(key);
      }
    });
    return dates.size;
  }, [books]);

  const stats = [
    { label: "Прочитано", value: totalBooks, icon: BookOpen, color: "text-primary" },
    { label: "Улюблених", value: favoriteBooks, icon: Heart, color: "text-rose-500" },
    {
      label: "Днів активності",
      value: readingDaysCount,
      icon: TrendingUp,
      color: "text-orange-500",
    },
  ];

  const readingGoal = useMemo(() => {
    const target = 60;
    const current = totalBooks;
    const percentage = target
      ? Math.min(100, Math.round((current / target) * 100))
      : 0;

    return {
      current,
      target,
      percentage,
    };
  }, [totalBooks]);

  const favoriteGenres = [
    { name: "Романтика", percentage: 35, color: "from-pink-400 to-rose-400" },
    { name: "Класика", percentage: 28, color: "from-blue-400 to-cyan-400" },
    { name: "Фентезі", percentage: 22, color: "from-purple-400 to-pink-400" },
    { name: "Інше", percentage: 15, color: "from-amber-400 to-orange-400" },
  ];

  const displayName = profile?.name?.trim() || "Мій профіль";
  const displayEmail = profile?.email || "";
  const displayBio =
    profile?.bio?.trim() ||
    "Додайте короткий опис про себе у профілі, щоб інші знали, що ви любите читати ✨";

  // --------- EDIT PROFILE MODAL ---------
  const openEditProfile = () => {
    if (!profile) return;
    setEditName(profile.name || "");
    setEditBio(profile.bio || "");
    setEditAvatarUrl(profile.avatar_url || "");
    setEditError("");
    setIsEditOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError("");

    if (!editName.trim()) {
      setEditError("Ім’я не може бути порожнім");
      return;
    }

    if (editName.trim().length < 2) {
      setEditError("Ім’я має містити щонайменше 2 символи");
      return;
    }

    if (editBio.length > 300) {
      setEditError("Біо не може бути довшим за 300 символів");
      return;
    }

    try {
      setEditLoading(true);
      const payload = {
        name: editName.trim(),
        bio: editBio.trim(),
        avatar_url: editAvatarUrl.trim() || null,
      };
      await updateProfile(payload);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              name: payload.name,
              bio: payload.bio,
              avatar_url: payload.avatar_url,
            }
          : prev
      );
      setIsEditOpen(false);
    } catch (e: any) {
      setEditError(e?.message || "Не вдалося оновити профіль");
    } finally {
      setEditLoading(false);
    }
  };

  // --------- CHANGE PASSWORD MODAL ---------
  const openPasswordModal = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
    setIsPasswordOpen(true);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError("Заповніть усі поля");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Новий пароль має містити щонайменше 6 символів");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Паролі не співпадають");
      return;
    }

    try {
      setPasswordLoading(true);
      await changePassword(oldPassword, newPassword);
      setIsPasswordOpen(false);
      alert("Пароль успішно змінено 🎉");
    } catch (e: any) {
      setPasswordError(e?.message || "Не вдалося змінити пароль");
    } finally {
      setPasswordLoading(false);
    }
  };

  // --------- DELETE ACCOUNT MODAL ---------
  const openDeleteModal = () => {
    setDeleteError("");
    setIsDeleteOpen(true);
  };

  const handleDeleteAccount = async () => {
    setDeleteError("");
    try {
      setDeleteLoading(true);
      await deleteAccount();
      logout();
      navigate("/auth");
    } catch (e: any) {
      setDeleteError(e?.message || "Не вдалося видалити акаунт");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="p-4 pb-20">
        <p className="text-sm text-muted-foreground">Завантаження профілю...</p>
      </div>
    );
  }

  const achievements = [
    {
      title: "Книжковий черв'ячок",
      emoji: "🐛",
      description: "10 книг прочитано",
      unlocked: totalBooks >= 10,
    },
    {
      title: "Ранкова пташка",
      emoji: "🌅",
      description: "7 днів активності",
      unlocked: readingDaysCount >= 7,
    },
    {
      title: "Ніч з книгою",
      emoji: "🌙",
      description: "Читання після півночі (симуляція)",
      unlocked: false,
    },
    {
      title: "Бібліофіл",
      emoji: "📚",
      description: "50 книг прочитано",
      unlocked: totalBooks >= 50,
    },
    {
      title: "Соціальна душа",
      emoji: "💬",
      description: "Активність у спільноті",
      unlocked: false,
    },
    {
      title: "Натхнення",
      emoji: "✨",
      description: "100 цитат",
      unlocked: false,
    },
  ];

  return (
    <div className="pb-20">
      {/* Хедер профілю */}
      <div className="bg-gradient-to-br from-primary/30 via-accent/20 to-secondary/30 px-4 pt-6 pb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <Avatar
              className="h-20 w-20 border-4 border-white shadow-lg"
              role="img"
              aria-label={`Аватар користувача ${displayName}`}
            >
              <AvatarFallback className="bg-gradient-to-