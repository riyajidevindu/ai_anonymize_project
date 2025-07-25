import React from "react";
import { List, ListItem, ListItemIcon, ListItemText, Divider, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { NAVIGATION } from "../navigation";
import { NavigationItem, NavigationPageItem } from '@toolpad/core/AppProvider';

const SideBar: React.FC = () => {
  const navigate = useNavigate();

  // Type guard to check if item is a page item
  const isPageItem = (item: NavigationItem): item is NavigationPageItem => {
    return 'segment' in item && item.segment !== undefined;
  };

  // Type guard to check if item is a header
  const isHeader = (item: NavigationItem): item is { kind: 'header'; title: string } => {
    return 'kind' in item && item.kind === 'header';
  };

  // Type guard to check if item is a divider
  const isDivider = (item: NavigationItem): item is { kind: 'divider' } => {
    return 'kind' in item && item.kind === 'divider';
  };

   const handleNavigation = (segment: string) => {
    navigate(`/${segment}`);
  };

  const renderMenu = (items: typeof NAVIGATION) => {
    return items.map((item, index) => {
      // Handle dividers
      if (isDivider(item)) {
        return <Divider key={`divider-${index}`} sx={{ my: 1 }} />;
      }

      // Handle headers
      if (isHeader(item)) {
        return (
          <Typography
            key={`header-${index}`}
            variant="overline"
            sx={{
              px: 2,
              py: 1,
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'text.secondary',
              textTransform: 'uppercase',
              letterSpacing: '0.08em'
            }}
          >
            {item.title}
          </Typography>
        );
      }

      // Handle page items
      if (isPageItem(item)) {
        return (
          <React.Fragment key={item.segment}>
            <ListItem 
              component="button" 
                onClick={() => item.segment && handleNavigation(item.segment)}
              sx={{
                borderRadius: 1,
                mx: 1,
                mb: 0.5,
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.title} />
            </ListItem>
            
            {/* Handle children/nested items */}
            {item.children && item.children.map((child) => (
              isPageItem(child) ? (
                <ListItem
                  key={`${item.segment}-${child.segment}`}
                  component="button"
                  onClick={() => handleNavigation(`${item.segment}/${child.segment}`)}
                  sx={{
                    borderRadius: 1,
                    mx: 1,
                    mb: 0.5,
                    pl: 4, // Indent child items
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    {child.icon}
                  </ListItemIcon>
                  <ListItemText primary={child.title} />
                </ListItem>
              ) : null
            ))}
          </React.Fragment>
        );
      }

      return null;
    });
  };

  return (
    <div className="side-bar">
      <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
        {renderMenu(NAVIGATION)}
      </List>
    </div>
  );
};

export default SideBar;
