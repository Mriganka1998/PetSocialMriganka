"use client";

import * as React from "react";
import {
  Box,
  CssBaseline,
  Typography,
  Toolbar,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import { styled, useTheme, Theme, CSSObject } from "@mui/material/styles";
import MuiDrawer from "@mui/material/Drawer";
import MuiAppBar, { AppBarProps as MuiAppBarProps } from "@mui/material/AppBar";
import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Storefront as StorefrontIcon,
  Article as ArticleIcon,
  ShoppingCart as ShoppingCartIcon,
  ExpandLess,
  ExpandMore,
} from "@mui/icons-material";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/config/supabase/supabase.client";

const drawerWidth = 240;

// Drawer open/close mixins
const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled("div")(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

interface AppBarProps extends MuiAppBarProps {
  open?: boolean;
}

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})<AppBarProps>(({ theme, open }) => ({
  zIndex: theme.zIndex.drawer + 1,
  backgroundColor: "#1976d2",
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
  }),
}));

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": closedMixin(theme),
  }),
}));

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = React.useState(true);
  const [usersOpen, setUsersOpen] = React.useState(false);
  const [sellersOpen, setSellersOpen] = React.useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = React.useState(false);

  // Responsive collapse for smaller screens
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1000) setOpen(false);
      else setOpen(true);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleDrawerOpen = () => setOpen(true);
  const handleDrawerClose = () => setOpen(false);

  const handleUsersToggle = () => setUsersOpen((prev) => !prev);
  const handleSellersToggle = () => setSellersOpen((prev) => !prev);

  const handleLogoutClick = () => setLogoutDialogOpen(true);
  const handleLogoutCancel = () => setLogoutDialogOpen(false);

  const handleLogoutConfirm = async () => {
    try {
      await supabase.auth.signOut();
      setLogoutDialogOpen(false);
      router.replace("/auth/login");
    } catch (error) {
      console.error("Error logging out:", error);
      setLogoutDialogOpen(false);
    }
  };

  // Determine active route for highlighting
  const isActive = (route: string) => pathname === route;

  // Determine dynamic page title
  const getTitle = () => {
    if (pathname.startsWith("/superadmin/users")) return "Users Management";
    if (pathname.startsWith("/superadmin/sellers")) return "Sellers Management";
    if (pathname.startsWith("/superadmin/posts")) return "Posts Management";
    if (pathname.startsWith("/superadmin/orders")) return "Orders Overview";
    return "Super Admin Dashboard";
  };

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* Top AppBar */}
      <AppBar position="fixed" open={open}>
        <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
          <Box sx={{ display: "flex", alignItems: "center" }}>
            {!open && (
              <IconButton color="inherit" onClick={handleDrawerOpen} edge="start" sx={{ mr: 2 }}>
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h6" noWrap>
              {getTitle()}
            </Typography>
          </Box>
          <Button
            color="inherit"
            variant="outlined"
            onClick={handleLogoutClick}
            sx={{
              borderColor: "white",
              color: "white",
              textTransform: "none",
              "&:hover": { borderColor: "#ff4081", color: "#ff4081" },
            }}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      {/* Logout Dialog */}
      <Dialog open={logoutDialogOpen} onClose={handleLogoutCancel}>
        <DialogTitle>Confirm Logout</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to log out? You’ll be redirected to the login page.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleLogoutCancel}>Cancel</Button>
          <Button onClick={handleLogoutConfirm} color="error" variant="contained">
            Logout
          </Button>
        </DialogActions>
      </Dialog>

      {/* Sidebar Drawer */}
      <Drawer variant="permanent" open={open}>
        <DrawerHeader>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === "rtl" ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </DrawerHeader>
        <Divider />

        <List>
          {/* Dashboard */}
          <Link href="/superadmin" passHref>
            <ListItem disablePadding>
              <ListItemButton selected={isActive("/superadmin")}>
                <ListItemIcon>
                  <DashboardIcon color={isActive("/superadmin") ? "primary" : "inherit"} />
                </ListItemIcon>
                <ListItemText primary="Dashboard" />
              </ListItemButton>
            </ListItem>
          </Link>

          {/* Users */}
          <ListItemButton onClick={handleUsersToggle}>
            <ListItemIcon>
              <PeopleIcon />
            </ListItemIcon>
            <ListItemText primary="Users" />
            {usersOpen ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={usersOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <Link href="/superadmin/users" passHref>
                <ListItemButton sx={{ pl: 4 }} selected={pathname.startsWith("/superadmin/users")}>
                  <ListItemIcon>
                    <PeopleIcon color={pathname.startsWith("/superadmin/users") ? "primary" : "inherit"} />
                  </ListItemIcon>
                  <ListItemText primary="User List" />
                </ListItemButton>
              </Link>
            </List>
          </Collapse>

          {/* Sellers */}
          <ListItemButton onClick={handleSellersToggle}>
            <ListItemIcon>
              <StorefrontIcon />
            </ListItemIcon>
            <ListItemText primary="Sellers" />
            {sellersOpen ? <ExpandLess /> : <ExpandMore />}
          </ListItemButton>
          <Collapse in={sellersOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              <Link href="/superadmin/sellers" passHref>
                <ListItemButton sx={{ pl: 4 }} selected={pathname.startsWith("/superadmin/sellers")}>
                  <ListItemIcon>
                    <StorefrontIcon color={pathname.startsWith("/superadmin/sellers") ? "primary" : "inherit"} />
                  </ListItemIcon>
                  <ListItemText primary="Seller List" />
                </ListItemButton>
              </Link>
            </List>
          </Collapse>

          {/* Posts */}
          <Link href="/superadmin/posts" passHref>
            <ListItem disablePadding>
              <ListItemButton selected={pathname.startsWith("/superadmin/posts")}>
                <ListItemIcon>
                  <ArticleIcon color={pathname.startsWith("/superadmin/posts") ? "primary" : "inherit"} />
                </ListItemIcon>
                <ListItemText primary="Posts" />
              </ListItemButton>
            </ListItem>
          </Link>

          {/* Orders */}
          <Link href="/superadmin/orders" passHref>
            <ListItem disablePadding>
              <ListItemButton selected={pathname.startsWith("/superadmin/orders")}>
                <ListItemIcon>
                  <ShoppingCartIcon color={pathname.startsWith("/superadmin/orders") ? "primary" : "inherit"} />
                </ListItemIcon>
                <ListItemText primary="Orders" />
              </ListItemButton>
            </ListItem>
          </Link>
        </List>
      </Drawer>

      {/* Page Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <DrawerHeader />
        {children}
      </Box>
    </Box>
  );
}
