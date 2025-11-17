"use client";

import SuperAdminLayout from "@/layout/superadminlayout";
import {
  Typography,
  Paper,
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Divider,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useEffect, useState } from "react";
import { supabase } from "@/config/supabase/supabase.client";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { formatDateTime } from "@/utils/dateFormatter";

interface Post {
  id: string;
  user_id: string;
  content: string;
  image_url?: string;
  created_at: string;
  updated_at?: string;
  likesCount: number;
  commentsCount: number;
  authorEmail?: string; // This will be fetched from auth.users
}

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  authorEmail?: string;
}

interface Like {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
  authorEmail?: string;
}

function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [postComments, setPostComments] = useState<Comment[]>([]);
  const [postLikes, setPostLikes] = useState<Like[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all posts on mount
  useEffect(() => {
    fetchPosts();
  }, []);

  // Fetch posts with counts and author emails
  const fetchPosts = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("[Posts] ===== STARTING FETCH =====");

      // Fetch all posts
      const { data: postsData, error: postsError } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      if (postsError) {
        console.error("[Posts] Error fetching posts:", postsError);
        setError(
          `Failed to fetch posts: ${postsError.message}. Code: ${postsError.code}`
        );
        setLoading(false);
        return;
      }

      console.log("[Posts] Successfully fetched", postsData.length, "posts");

      // For each post, fetch likes count, comments count, and author email
      const postsWithStats = await Promise.all(
        postsData.map(async (post) => {
          try {
            // Count likes
            const { count: likesCount, error: likesError } = await supabase
              .from("post_likes")
              .select("*", { count: "exact", head: true })
              .eq("post_id", post.id);

            if (likesError) {
              console.error(
                `[Posts] Error counting likes for post ${post.id}:`,
                likesError
              );
            }

            // Count comments
            const { count: commentsCount, error: commentsError } =
              await supabase
                .from("post_comments")
                .select("*", { count: "exact", head: true })
                .eq("post_id", post.id);

            if (commentsError) {
              console.error(
                `[Posts] Error counting comments for post ${post.id}:`,
                commentsError
              );
            }

            // Fetch author email from auth.users
            let authorEmail = "Unknown";
            if (post.user_id) {
              const { data: userData, error: userError } = await supabase
                .from("auth.users")
                .select("email")
                .eq("id", post.user_id)
                .single();

              if (userError) {
                console.error(
                  `[Posts] Error fetching user email for user_id ${post.user_id}:`,
                  userError
                );
              } else if (userData?.email) {
                authorEmail = userData.email;
              }
            }

            return {
              ...post,
              likesCount: likesCount || 0,
              commentsCount: commentsCount || 0,
              authorEmail: authorEmail,
            };
          } catch (err) {
            console.error(`[Posts] Error processing post ${post.id}:`, err);
            return {
              ...post,
              likesCount: 0,
              commentsCount: 0,
              authorEmail: "Unknown",
            };
          }
        })
      );

      console.log("[Posts] Posts with stats:", postsWithStats.length);
      setPosts(postsWithStats);
    } catch (err: any) {
      console.error("[Posts] Fatal error:", err);
      setError(
        err?.message || "Failed to load posts. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch post details (likes + comments)
  const fetchPostDetails = async (postId: string) => {
    setDetailsLoading(true);
    setPostComments([]);
    setPostLikes([]);

    try {
      console.log(`[PostDetails] Fetching details for post: ${postId}`);

      // Fetch comments
      const { data: commentsData, error: commentsError } = await supabase
        .from("post_comments")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });

      if (commentsError) {
        console.error("[PostDetails] Error fetching comments:", commentsError);
      } else {
        console.log(
          "[PostDetails] Comments fetched:",
          commentsData?.length || 0
        );
        const commentsWithEmail = await Promise.all(
          (commentsData || []).map(async (c) => {
            let authorEmail = "Unknown";
            if (c.user_id) {
              const { data: userData, error: userError } = await supabase
                .from("auth.users")
                .select("email")
                .eq("id", c.user_id)
                .single();

              if (userError) {
                console.error(
                  `[PostDetails] Error fetching user email for comment user_id ${c.user_id}:`,
                  userError
                );
              } else if (userData?.email) {
                authorEmail = userData.email;
              }
            }
            return {
              ...c,
              authorEmail: authorEmail,
            };
          })
        );
        setPostComments(commentsWithEmail);
      }

      // Fetch likes
      const { data: likesData, error: likesError } = await supabase
        .from("post_likes")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: false });

      if (likesError) {
        console.error("[PostDetails] Error fetching likes:", likesError);
      } else {
        console.log("[PostDetails] Likes fetched:", likesData?.length || 0);
        const likesWithEmail = await Promise.all(
          (likesData || []).map(async (l) => {
            let authorEmail = "Unknown";
            if (l.user_id) {
              const { data: userData, error: userError } = await supabase
                .from("auth.users")
                .select("email")
                .eq("id", l.user_id)
                .single();

              if (userError) {
                console.error(
                  `[PostDetails] Error fetching user email for like user_id ${l.user_id}:`,
                  userError
                );
              } else if (userData?.email) {
                authorEmail = userData.email;
              }
            }
            return {
              ...l,
              authorEmail: authorEmail,
            };
          })
        );
        setPostLikes(likesWithEmail);
      }
    } catch (err: any) {
      console.error("[PostDetails] Fatal error:", err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleViewDetails = (post: Post) => {
    console.log("[UI] Opening details for post:", post.id);
    setSelectedPost(post);
    setDialogOpen(true);
    fetchPostDetails(post.id);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedPost(null);
    setPostComments([]);
    setPostLikes([]);
  };

  const columns: GridColDef<Post>[] = [
    {
      field: "id",
      headerName: "Post ID",
      width: 120,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontSize: "0.875rem" }}>
          {params.value.substring(0, 8)}...
        </Typography>
      ),
    },
    {
      field: "content",
      headerName: "Content",
      flex: 1,
      minWidth: 250,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            lineHeight: 1.4,
          }}
        >
          {params.value || "(No content)"}
        </Typography>
      ),
    },
    {
      field: "authorEmail",
      headerName: "Author",
      width: 200,
      renderCell: (params) => (
        <Typography variant="body2" noWrap>
          {params.value || "Unknown"}
        </Typography>
      ),
    },
    {
      field: "likesCount",
      headerName: "Likes",
      width: 80,
      align: "center",
    },
    {
      field: "commentsCount",
      headerName: "Comments",
      width: 100,
      align: "center",
    },
    {
      field: "created_at",
      headerName: "Created At",
      width: 180,
      valueFormatter: (value) => {
        try {
          return formatDateTime(value, "en-IN");
        } catch {
          return new Date(value).toLocaleString("en-IN");
        }
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      align: "center",
      renderCell: (params) => (
        <IconButton
          color="primary"
          onClick={() => handleViewDetails(params.row)}
          size="small"
        >
          <VisibilityIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      {/* Header */}
      <Paper
        elevation={3}
        sx={{
          p: 3,
          borderRadius: 3,
          backgroundColor: "#1e1e1e",
          color: "#fff",
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Posts Management
        </Typography>
        <Typography variant="body2" color="gray">
          View and manage all posts across the platform (Read-only)
        </Typography>
      </Paper>

      {/* Error State */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Info Alert */}
      <Alert severity="info" sx={{ mb: 2 }}>
        Total Posts: {posts.length} | This is a read-only view
      </Alert>

      {/* Refresh Button */}
      <Box sx={{ mb: 2 }}>
        <Button variant="contained" onClick={fetchPosts} disabled={loading}>
          {loading ? "Loading..." : "Refresh Posts"}
        </Button>
      </Box>

      {/* DataGrid */}
      <Paper elevation={3} sx={{ p: 2 }}>
        <Box sx={{ height: 600, width: "100%" }}>
          <DataGrid
            getRowId={(row) => row.id}
            rows={posts}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 25, 50, 100]}
            loading={loading}
            disableRowSelectionOnClick
            sx={{
              "& .MuiDataGrid-cell": {
                color: "#000",
                py: 1,
              },
              "& .MuiDataGrid-row": {
                minHeight: "60px !important",
              },
            }}
          />
        </Box>
      </Paper>

      {/* Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { minHeight: "500px" },
        }}
      >
        <DialogTitle sx={{ bgcolor: "#1e1e1e", color: "#fff" }}>
          Post Details (Read-Only)
        </DialogTitle>
        <DialogContent dividers>
          {detailsLoading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              py={8}
            >
              <CircularProgress />
            </Box>
          ) : (
            selectedPost && (
              <Box>
                {/* Post Content Section */}
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  📝 Post Content
                </Typography>
                <Paper
                  sx={{ p: 3, mb: 3, bgcolor: "#f9f9f9", borderRadius: 2 }}
                >
                  <Typography
                    variant="body1"
                    sx={{ mb: 2, whiteSpace: "pre-wrap" }}
                  >
                    {selectedPost.content || "(No content)"}
                  </Typography>

                  {selectedPost.image_url && (
                    <Box
                      component="img"
                      src={selectedPost.image_url}
                      alt="Post image"
                      sx={{
                        maxWidth: "100%",
                        maxHeight: "400px",
                        mt: 2,
                        borderRadius: 2,
                        boxShadow: 2,
                      }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  )}

                  <Box
                    sx={{ display: "flex", gap: 2, mt: 3, flexWrap: "wrap" }}
                  >
                    <Chip
                      icon={<span>❤️</span>}
                      label={`${selectedPost.likesCount} Likes`}
                      color="error"
                      variant="outlined"
                    />
                    <Chip
                      icon={<span>💬</span>}
                      label={`${selectedPost.commentsCount} Comments`}
                      color="primary"
                      variant="outlined"
                    />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{ display: "block", mb: 0.5 }}
                  >
                    <strong>Post ID:</strong> {selectedPost.id}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{ display: "block", mb: 0.5 }}
                  >
                    <strong>Author Email:</strong> {selectedPost.authorEmail}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{ display: "block", mb: 0.5 }}
                  >
                    <strong>Created:</strong>{" "}
                    {formatDateTime(selectedPost.created_at, "en-IN")}
                  </Typography>
                  {selectedPost.updated_at && (
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      sx={{ display: "block" }}
                    >
                      <strong>Updated:</strong>{" "}
                      {formatDateTime(selectedPost.updated_at, "en-IN")}
                    </Typography>
                  )}
                </Paper>

                <Divider sx={{ my: 3 }} />

                {/* Likes Section */}
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  ❤️ Likes ({postLikes.length})
                </Typography>
                {postLikes.length > 0 ? (
                  <Box sx={{ mb: 3 }}>
                    {postLikes.map((like) => (
                      <Chip
                        key={like.id}
                        label={`${like.authorEmail} - ${new Date(
                          like.created_at
                        ).toLocaleDateString("en-IN")}`}
                        sx={{ mr: 1, mb: 1 }}
                        variant="outlined"
                        size="small"
                      />
                    ))}
                  </Box>
                ) : (
                  <Typography
                    variant="body2"
                    color="textSecondary"
                    sx={{ mb: 3, fontStyle: "italic" }}
                  >
                    No likes yet
                  </Typography>
                )}

                <Divider sx={{ my: 3 }} />

                {/* Comments Section */}
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                  💬 Comments ({postComments.length})
                </Typography>
                {postComments.length > 0 ? (
                  <Box sx={{ maxHeight: 400, overflowY: "auto", pr: 1 }}>
                    {postComments.map((comment) => (
                      <Paper
                        key={comment.id}
                        sx={{ p: 2, mb: 2, bgcolor: "#f5f5f5" }}
                        elevation={1}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "start",
                            mb: 1,
                          }}
                        >
                          <Typography
                            variant="body2"
                            fontWeight="bold"
                            color="primary"
                          >
                            {comment.authorEmail}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {formatDateTime(comment.created_at, "en-IN")}
                          </Typography>
                        </Box>
                        <Typography
                          variant="body1"
                          sx={{ mb: 1, whiteSpace: "pre-wrap" }}
                        >
                          {comment.content}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          ID: {comment.id}
                        </Typography>
                      </Paper>
                    ))}
                  </Box>
                ) : (
                  <Typography
                    variant="body2"
                    color="textSecondary"
                    sx={{ fontStyle: "italic" }}
                  >
                    No comments yet
                  </Typography>
                )}
              </Box>
            )
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </SuperAdminLayout>
  );
}

export default PostsPage;