const styles = {
    container: {
        minHeight: '100vh',
        width: '100vw',
        backgroundColor: '#121212',
        color: '#ffffff',
        padding: '3rem',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflowX: 'hidden',
    },
    title: {
        textAlign: 'center',
        mb: 5,
        marginTop: '60px',
        fontSize: { xs: '3rem', md: '3.5rem' },
        fontWeight: 'bold',
        color: '#ffffff',
    },
    content: {
        display: 'grid',
        gap: 4,
        gridTemplateColumns: { xs: '1fr', md: '300px 1fr' },
        mx: 'auto',
        maxWidth: '1400px',
    },
    leftColumn: {
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        height: '100%',
    },
    rightColumn: {
        display: 'grid',
        gap: 4,
        gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
    },
    section: {
        backgroundColor: '#1e1e1e',
        p: 4,
        borderRadius: 2,
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 0 20px rgba(244, 67, 54, 0.3)',
            '&::before': {
                animation: 'borderRotate 3s linear infinite',
                opacity: 0.7,
            },
        },
        '&::before': {
            content: '""',
            position: 'absolute',
            top: -50,
            left: -50,
            right: -50,
            bottom: -50,
            background: 'conic-gradient(from 0deg, transparent 0%, #f44336 25%, #f44336 50%, transparent 100%)',
            animation: 'none',
            opacity: 0,
            transition: 'opacity 0.3s ease',
            pointerEvents: 'none',
        },
        '&::after': {
            content: '""',
            position: 'absolute',
            top: 2,
            right: 2,
            bottom: 2,
            left: 2,
            background: '#1e1e1e',
            borderRadius: 1,
            zIndex: 0,
        },
        '& > *': {
            position: 'relative',
            zIndex: 1,
        },
        '@keyframes borderRotate': {
            '0%': {
                transform: 'rotate(0deg)',
            },
            '100%': {
                transform: 'rotate(360deg)',
            },
        },
    },
    sectionTitle: {
        mb: 3,
        pb: 2,
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: '1.8rem',
    },
    togglesContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
    },
    toggleItem: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        p: 2,
        '& .MuiTypography-root': {
            color: '#ffffff',
            fontSize: '1.2rem',
        },
        '& .MuiSwitch-root': {
            transform: 'scale(1.2)',
            '& .Mui-checked': {
                color: '#f44336',
                '& + .MuiSwitch-track': {
                    backgroundColor: '#f44336 !important',
                },
            },
        },
    },
    slidersContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
    },
    sliderItem: {
        '& .MuiTypography-root': {
            color: '#ffffff',
            marginBottom: 2,
            fontSize: '1.2rem',
        },
        '& .MuiSlider-root': {
            color: '#f44336',
            padding: '15px 0',
            '& .MuiSlider-thumb': {
                width: 20,
                height: 20,
            },
            '& .MuiSlider-rail': {
                height: 8,
            },
            '& .MuiSlider-track': {
                height: 8,
            },
        },
    },
    commandsContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        '& .MuiTypography-root': {
            color: '#ffffff',
        },
    },
    commandCategory: {
        color: '#f44336 !important',
        fontWeight: 'bold',
        mt: 2,
        '&:first-of-type': {
            mt: 0,
        },
    },
    testButton: {
        mt: 3,
        backgroundColor: '#f44336',
        padding: '12px 24px',
        fontSize: '1.1rem',
        '&:hover': {
            backgroundColor: '#d32f2f',
        },
    },
    resetContainer: {
        display: 'flex',
        gap: 3,
        justifyContent: 'center',
    },
    resetButton: {
        flex: 1,
        padding: '12px 24px',
        fontSize: '1.1rem',
        '&.MuiButton-containedPrimary': {
            backgroundColor: '#f44336',
            '&:hover': {
                backgroundColor: '#d32f2f',
            },
        },
        '&.MuiButton-containedError': {
            backgroundColor: '#d32f2f',
            '&:hover': {
                backgroundColor: '#b71c1c',
            },
        },
    },
    shortcutsContainer: {
        textAlign: 'center',
        '& .MuiTypography-root': {
            color: '#ffffff',
            fontSize: '1.2rem',
        },
    },
    shortcuts: {
        mb: 2,
        '& strong': {
            color: '#f44336',
            fontSize: '1.3rem',
        },
    },
    divider: {
        my: 3,
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    controlButtons: {
        position: 'fixed',
        bottom: 20,
        right: 20,
        display: 'flex',
        gap: 2,
        zIndex: 1000,
    },
    muteButton: {
        backgroundColor: '#1e1e1e',
        color: '#f44336',
        '&:hover': {
            backgroundColor: '#2e2e2e',
        },
    },
    playButton: {
        backgroundColor: '#1e1e1e',
        color: '#f44336',
        '&:hover': {
            backgroundColor: '#2e2e2e',
        },
    }
};

export default styles;
