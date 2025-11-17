"use client";

import SuperAdminLayout from "@/layout/superadminlayout";
import {
  Typography,
  Paper,
  Box,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Avatar,
  Chip,
  LinearProgress,
  useTheme,
  alpha,
} from "@mui/material";
import {
  People as PeopleIcon,
  Storefront as StorefrontIcon,
  ShoppingCart as ShoppingCartIcon,
  Article as ArticleIcon,
  MonetizationOn as MonetizationOnIcon,
  TrendingUp as TrendingUpIcon,
  AccessTime as AccessTimeIcon,
  Verified as VerifiedIcon,
} from "@mui/icons-material";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/config/supabase/supabase.client";

interface DashboardStats {
  totalUsers: number;
  totalSellers: number;
  totalOrders: number;
  totalPosts: number;
  totalRevenue: number;
  newUsersThisWeek: number;
  ordersThisWeek: number;
  revenueThisWeek: number;
  topSellers: Array<{ email: string; orders: number; revenue: number }>;
}

const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  trend,
  trendValue,
  loading,
  subtitle,
}: {
  title: string;
  value: number | string;
  icon: any;
  color: string;
  trend?: "up" | "down";
  trendValue?: string;
  loading?: boolean;
  subtitle?: string;
}) => {
  const theme = useTheme();
  
  return (
    <Card
      sx={{
        height: "100%",
        background: `linear-gradient(145deg, ${alpha(color, 0.1)} 0%, ${alpha(color, 0.02)} 100%)`,
        border: `1px solid ${alpha(color, 0.2)}`,
        backdropFilter: "blur(10px)",
        borderRadius: 3,
        transition: "transform 0.3s ease, box-shadow 0.3s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: `0 8px 24px ${alpha(color, 0.2)}`,
        },
        overflow: "hidden",
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box>
            <Typography variant="caption" color="textSecondary" gutterBottom sx={{ fontWeight: 500 }}>
              {title}
            </Typography>
            <Typography 
              variant="h4" 
              fontWeight="bold" 
              sx={{ 
                color: color,
                mt: 0.5,
                transition: "all 0.3s ease"
              }}
            >
              {loading ? <CircularProgress size={24} /> : value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: "block" }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar 
            sx={{ 
              bgcolor: alpha(color, 0.15), 
              color: color,
              width: 52,
              height: 52,
              ml: 1.5
            }}
          >
            <Icon sx={{ fontSize: 28 }} />
          </Avatar>
        </Box>
        
        {trend && trendValue && (
          <Box sx={{ mt: 2, display: "flex", alignItems: "center" }}>
            <Chip
              icon={<TrendingUpIcon fontSize="small" />}
              label={trendValue}
              size="small"
              sx={{
                bgcolor: trend === "up" ? alpha(theme.palette.success.main, 0.15) : alpha(theme.palette.error.main, 0.15),
                color: trend === "up" ? theme.palette.success.main : theme.palette.error.main,
              }}
            />
            <Typography variant="caption" color="textSecondary" sx={{ ml: 1 }}>
              {trend === "up" ? "↑ this week" : "↓ this week"}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const MetricCard = ({
  title,
  value,
  subtitle,
  progress,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  progress?: number;
  color: string;
}) => (
  <Paper
    sx={{
      p: 2.5,
      borderRadius: 2.5,
      bgcolor: "background.paper",
      border: "1px solid",
      borderColor: "divider",
      transition: "all 0.3s ease",
      "&:hover": {
        borderColor: alpha(color, 0.5),
        boxShadow: `0 4px 20px ${alpha(color, 0.1)}`,
      },
    }}
  >
    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
      {title}
    </Typography>
    <Typography variant="h5" fontWeight="bold" sx={{ color }}>
      {value}
    </Typography>
    <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: "block" }}>
      {subtitle}
    </Typography>
    {progress !== undefined && (
      <Box sx={{ mt: 1.5 }}>
        <LinearProgress 
          variant="determinate" 
          value={progress} 
          sx={{ 
            height: 6, 
            borderRadius: 3,
            bgcolor: alpha(color, 0.1),
            '& .MuiLinearProgress-bar': {
              bgcolor: color,
            }
          }} 
        />
      </Box>
    )}
  </Paper>
);

const TopSellersTable = ({ topSellers }: { topSellers: DashboardStats["topSellers"] }) => (
  <Paper sx={{ p: 0, borderRadius: 2.5, overflow: "hidden" }}>
    <Box sx={{ p: 2.5, bgcolor: "background.default", borderBottom: "1px solid", borderColor: "divider" }}>
      <Typography variant="subtitle1" fontWeight="bold">
        Top Performing Sellers
      </Typography>
    </Box>
    <Box sx={{ p: 0 }}>
      {topSellers.length > 0 ? (
        topSellers.map((seller, index) => (
          <Box 
            key={seller.email} 
            sx={{ 
              p: 2.5, 
              display: "flex", 
              alignItems: "center",
              borderBottom: index < topSellers.length - 1 ? "1px solid" : "none",
              borderColor: "divider",
              "&:last-child": { borderBottom: "none" }
            }}
          >
            <Box 
              sx={{ 
                width: 32, 
                height: 32, 
                borderRadius: "50%", 
                bgcolor: alpha("#4CAF50", 0.1),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mr: 1.5
              }}
            >
              <Typography variant="caption" fontWeight="bold" sx={{ color: "#4CAF50" }}>
                {index + 1}
              </Typography>
            </Box>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle2" noWrap>
                {seller.email}
              </Typography>
              <Box sx={{ display: "flex", gap: 2, mt: 0.5 }}>
                <Chip 
                  label={`${seller.orders} orders`} 
                  size="small" 
                  variant="outlined" 
                  sx={{ height: 20 }}
                />
                <Chip 
                  label={`₹${seller.revenue.toLocaleString()}`} 
                  size="small" 
                  variant="outlined" 
                  color="success"
                  sx={{ height: 20 }}
                />
              </Box>
            </Box>
            <VerifiedIcon sx={{ color: "success.main", ml: 1 }} />
          </Box>
        ))
      ) : (
        <Box sx={{ p: 3, textAlign: "center" }}>
          <Typography color="textSecondary">
            No seller data available
          </Typography>
        </Box>
      )}
    </Box>
  </Paper>
);

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalSellers: 0,
    totalOrders: 0,
    totalPosts: 0,
    totalRevenue: 0,
    newUsersThisWeek: 0,
    ordersThisWeek: 0,
    revenueThisWeek: 0,
    topSellers: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const theme = useTheme();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);

      // Calculate date for one week ago
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      
      // Run queries in parallel
      const [
        { count: usersCount },
        { count: sellersCount },
        { count: ordersCount },
        { count: postsCount },
        {  ordersData },
        { count: newUsersCount },
        { count: ordersThisWeekCount },
        {  ordersThisWeekData },
        {  topSellersData },
      ] = await Promise.all([
        // Total counts
        supabase.from("profiles").select("*", { count: "exact", head: true }).in("role", ["owner", "shop"]),
        supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "shop"),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("posts").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("totalAmmount"),
        
        // This week stats
        supabase.from("profiles").select("*", { count: "exact", head: true })
          .gte("created_at", oneWeekAgo.toISOString()),
        supabase.from("orders").select("*", { count: "exact", head: true })
          .gte("created_at", oneWeekAgo.toISOString()),
        supabase.from("orders").select("totalAmmount")
          .gte("created_at", oneWeekAgo.toISOString()),
        
        // Top sellers (last 30 days)
        supabase.rpc("get_top_sellers", { limit_count: 5 }),
      ]);

      // Compute totals
      const totalRevenue = 
        ordersData?.reduce(
          (sum, order) => sum + Number(order.totalAmmount || 0),
          0
        ) || 0;
      
      const revenueThisWeek = 
        ordersThisWeekData?.reduce(
          (sum, order) => sum + Number(order.totalAmmount || 0),
          0
        ) || 0;

      // Process top sellers
      const topSellers = (topSellersData || []).map((seller: any) => ({
        email: seller.email || "Unknown",
        orders: seller.order_count || 0,
        revenue: seller.total_revenue || 0,
      }));

      setStats({
        totalUsers: usersCount || 0,
        totalSellers: sellersCount || 0,
        totalOrders: ordersCount || 0,
        totalPosts: postsCount || 0,
        totalRevenue,
        newUsersThisWeek: newUsersCount || 0,
        ordersThisWeek: ordersThisWeekCount || 0,
        revenueThisWeek,
        topSellers,
      });
    } catch (err: any) {
      console.error("Error fetching dashboard stats:", err);
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  // Calculate trends
  const userGrowth = useMemo(() => {
    if (stats.totalUsers === 0) return { trend: "up" as const, value: "0%" };
    const growth = (stats.newUsersThisWeek / stats.totalUsers) * 100;
    return {
      trend: growth >= 0 ? "up" as const : "down" as const,
      value: `${growth > 0 ? "+" : ""}${growth.toFixed(1)}%`
    };
  }, [stats.totalUsers, stats.newUsersThisWeek]);

  const orderGrowth = useMemo(() => {
    if (stats.totalOrders === 0) return { trend: "up" as const, value: "0%" };
    const growth = (stats.ordersThisWeek / stats.totalOrders) * 100;
    return {
      trend: growth >= 0 ? "up" as const : "down" as const,
      value: `${growth > 0 ? "+" : ""}${growth.toFixed(1)}%`
    };
  }, [stats.totalOrders, stats.ordersThisWeek]);

  const revenueGrowth = useMemo(() => {
    if (stats.totalRevenue === 0) return { trend: "up" as const, value: "0%" };
    const growth = (stats.revenueThisWeek / stats.totalRevenue) * 100;
    return {
      trend: growth >= 0 ? "up" as const : "down" as const,
      value: `${growth > 0 ? "+" : ""}${growth.toFixed(1)}%`
    };
  }, [stats.totalRevenue, stats.revenueThisWeek]);

  return (
    <SuperAdminLayout>
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          p: 4,
          borderRadius: 4,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.9)} 0%, ${alpha(theme.palette.primary.dark, 0.9)} 100%)`,
          color: "#fff",
          mb: 3,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Box sx={{ position: "relative", zIndex: 2 }}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Super Admin Dashboard
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, maxWidth: "600px" }}>
            Welcome back! Here's your platform's performance overview and key metrics.
          </Typography>
          <Box sx={{ mt: 3, display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Chip 
              icon={<AccessTimeIcon />} 
              label="Real-time data" 
              size="small" 
              sx={{ 
                bgcolor: alpha("#fff", 0.2),
                color: "#fff",
                '& .MuiChip-icon': { color: "#fff" }
              }} 
            />
            <Chip 
              icon={<VerifiedIcon />} 
              label="Verified metrics" 
              size="small" 
              sx={{ 
                bgcolor: alpha("#fff", 0.2),
                color: "#fff",
                '& .MuiChip-icon': { color: "#fff" }
              }} 
            />
          </Box>
        </Box>
        <Box 
          sx={{ 
            position: "absolute",
            top: -40,
            right: -40,
            width: 200,
            height: 200,
            bgcolor: alpha(theme.palette.secondary.main, 0.1),
            borderRadius: "50%",
          }} 
        />
        <Box 
          sx={{ 
            position: "absolute",
            bottom: -60,
            left: -60,
            width: 300,
            height: 300,
            bgcolor: alpha(theme.palette.secondary.main, 0.05),
            borderRadius: "50%",
          }} 
        />
      </Paper>

      {/* Stats Section */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Users"
            value={stats.totalUsers.toLocaleString()}
            icon={PeopleIcon}
            color={theme.palette.primary.main}
            trend={userGrowth.trend}
            trendValue={userGrowth.value}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Sellers"
            value={stats.totalSellers.toLocaleString()}
            icon={StorefrontIcon}
            color={theme.palette.success.main}
            loading={loading}
            subtitle={`${stats.newUsersThisWeek} new this week`}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Orders"
            value={stats.totalOrders.toLocaleString()}
            icon={ShoppingCartIcon}
            color={theme.palette.warning.main}
            trend={orderGrowth.trend}
            trendValue={orderGrowth.value}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toLocaleString()}`}
            icon={MonetizationOnIcon}
            color={theme.palette.error.main}
            trend={revenueGrowth.trend}
            trendValue={revenueGrowth.value}
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* Metrics & Top Sellers */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 0, borderRadius: 3, overflow: "hidden" }}>
            <Box 
              sx={{ 
                p: 2.5, 
                bgcolor: "background.default", 
                borderBottom: "1px solid", 
                borderColor: "divider" 
              }}
            >
              <Typography variant="h6" fontWeight="bold">
                Platform Performance
              </Typography>
            </Box>
            <Grid container>
              <Grid item xs={12} sm={6} md={4} p={2.5}>
                <MetricCard
                  title="Active Posts"
                  value={stats.totalPosts.toLocaleString()}
                  subtitle="User-generated content"
                  progress={Math.min(100, Math.round((stats.totalPosts / 1000) * 100))}
                  color={theme.palette.primary.main}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4} p={2.5}>
                <MetricCard
                  title="Avg. Order Value"
                  value={`₹${stats.totalOrders ? (stats.totalRevenue / stats.totalOrders).toFixed(0) : "0"}`}
                  subtitle="Revenue per order"
                  progress={Math.min(100, Math.round((stats.totalRevenue / 100000) * 100))}
                  color={theme.palette.success.main}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4} p={2.5}>
                <MetricCard
                  title="This Week Revenue"
                  value={`₹${stats.revenueThisWeek.toLocaleString()}`}
                  subtitle="Last 7 days"
                  progress={Math.min(100, Math.round((stats.revenueThisWeek / 50000) * 100))}
                  color={theme.palette.warning.main}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4} p={2.5}>
                <MetricCard
                  title="New Users"
                  value={stats.newUsersThisWeek.toLocaleString()}
                  subtitle="This week"
                  progress={Math.min(100, Math.round((stats.newUsersThisWeek / 50) * 100))}
                  color={theme.palette.info.main}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4} p={2.5}>
                <MetricCard
                  title="Orders This Week"
                  value={stats.ordersThisWeek.toLocaleString()}
                  subtitle="Last 7 days"
                  progress={Math.min(100, Math.round((stats.ordersThisWeek / 100) * 100))}
                  color={theme.palette.secondary.main}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4} p={2.5}>
                <MetricCard
                  title="Seller Growth"
                  value={`${((stats.totalSellers / 100) * 100).toFixed(0)}%`}
                  subtitle="Of target (100)"
                  progress={Math.min(100, Math.round((stats.totalSellers / 100) * 100))}
                  color={theme.palette.error.main}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <TopSellersTable topSellers={stats.topSellers} />
        </Grid>
      </Grid>

      {/* Quick Stats Section */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <Paper sx={{ p: 3, borderRadius: 3, height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), mr: 1.5 }}>
                <PeopleIcon />
              </Avatar>
              <Typography variant="subtitle1" fontWeight="bold">
                User Engagement
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="textSecondary">Posts per user</Typography>
              <Typography variant="body2">
                {stats.totalUsers ? (stats.totalPosts / stats.totalUsers).toFixed(1) : "0.0"}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={stats.totalUsers ? Math.min(100, (stats.totalPosts / stats.totalUsers) * 20) : 0} 
              sx={{ height: 6, borderRadius: 3, mb: 2 }} 
            />
            <Typography variant="caption" color="textSecondary">
              Avg. {stats.totalUsers ? (stats.totalPosts / stats.totalUsers).toFixed(1) : "0.0"} posts/user
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <Paper sx={{ p: 3, borderRadius: 3, height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), mr: 1.5 }}>
                <StorefrontIcon />
              </Avatar>
              <Typography variant="subtitle1" fontWeight="bold">
                Seller Activity
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="textSecondary">Orders per seller</Typography>
              <Typography variant="body2">
                {stats.totalSellers ? (stats.totalOrders / stats.totalSellers).toFixed(1) : "0.0"}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={stats.totalSellers ? Math.min(100, (stats.totalOrders / stats.totalSellers) * 10) : 0} 
              sx={{ height: 6, borderRadius: 3, mb: 2 }} 
            />
            <Typography variant="caption" color="textSecondary">
              Avg. {stats.totalSellers ? (stats.totalOrders / stats.totalSellers).toFixed(1) : "0.0"} orders/seller
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <Paper sx={{ p: 3, borderRadius: 3, height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), mr: 1.5 }}>
                <ShoppingCartIcon />
              </Avatar>
              <Typography variant="subtitle1" fontWeight="bold">
                Order Efficiency
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="textSecondary">Revenue per order</Typography>
              <Typography variant="body2">
                ₹{stats.totalOrders ? (stats.totalRevenue / stats.totalOrders).toFixed(0) : "0"}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={stats.totalOrders ? Math.min(100, (stats.totalRevenue / stats.totalOrders) / 1000 * 100) : 0} 
              sx={{ height: 6, borderRadius: 3, mb: 2 }} 
            />
            <Typography variant="caption" color="textSecondary">
              Avg. ₹{stats.totalOrders ? (stats.totalRevenue / stats.totalOrders).toFixed(0) : "0"} per order
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <Paper sx={{ p: 3, borderRadius: 3, height: "100%" }}>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Avatar sx={{ bgcolor: alpha(theme.palette.error.main, 0.1), mr: 1.5 }}>
                <MonetizationOnIcon />
              </Avatar>
              <Typography variant="subtitle1" fontWeight="bold">
                Revenue Health
              </Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
              <Typography variant="body2" color="textSecondary">Avg. weekly growth</Typography>
              <Typography variant="body2" color={revenueGrowth.trend === "up" ? "success.main" : "error.main"}>
                {revenueGrowth.value}
              </Typography>
            </Box>
            <LinearProgress 
              variant="determinate" 
              value={revenueGrowth.trend === "up" ? 100 : 0} 
              sx={{ 
                height: 6, 
                borderRadius: 3, 
                mb: 2,
                "& .MuiLinearProgress-bar": {
                  bgcolor: revenueGrowth.trend === "up" ? theme.palette.success.main : theme.palette.error.main
                }
              }} 
            />
            <Typography variant="caption" color="textSecondary">
              {revenueGrowth.trend === "up" ? "Growing revenue" : "Revenue decreased"}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Footer */}
      <Paper
        sx={{
          p: 3,
          mt: 3,
          borderRadius: 3,
          backgroundColor: "#1e1e1e",
          color: "#fff",
        }}
      >
        <Typography variant="h6" fontWeight="bold" gutterBottom>
          Pet Social
        </Typography>
        <Typography variant="body2" color="gray">
          Welcome to the pet community.
        </Typography>
      </Paper>
    </SuperAdminLayout>
  );
}