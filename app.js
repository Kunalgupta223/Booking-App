// Simulated runtime config JSON (could be fetched from server)
    const config = {
      remotes: {
        bookingApp: {
          name: 'bookingApp',
          url: 'bookingApp', // logical name, no real URL since all in one file
          exposes: ['BookingList', 'BookingForm']
        }
      }
    };

    // Simple event bus for cross-app communication
    const eventBus = {
      events: {},
      on(event, listener) {
        if (!this.events[event]) this.events[event] = [];
        this.events[event].push(listener);
      },
      emit(event, data) {
        (this.events[event] || []).forEach(fn => fn(data));
      }
    };

    // Shared session state (e.g., logged-in user)
    const sharedState = {
      user: { name: 'Alice', role: 'user' }, // example logged-in user
      setUser (user) {
        this.user = user;
        eventBus.emit('userChanged', user);
      },
      getUser () {
        return this.user;
      }
    };

    // Micro-frontend implementations (simulate remote modules)
    const microFrontends = {
      bookingApp: {
        BookingList: function(container) {
          container.innerHTML = '';
          const user = sharedState.getUser ();

          const title = document.createElement('h2');
          title.textContent = 'Booking App - Booking List';

          const welcome = document.createElement('p');
          welcome.textContent = user ? `Welcome, ${user.name}. Here are your bookings:` : 'Please log in to see bookings.';

          const list = document.createElement('ul');
          list.className = 'list-group';

          // Simulated bookings
          const bookings = [
            { id: 1, facility: 'Conference Room A', date: '2024-07-01' },
            { id: 2, facility: 'Gym', date: '2024-07-05' }
          ];

          bookings.forEach(b => {
            const li = document.createElement('li');
            li.className = 'list-group-item';
            li.textContent = `${b.facility} on ${b.date}`;
            list.appendChild(li);
          });

          container.appendChild(title);
          container.appendChild(welcome);
          container.appendChild(list);

          // Update welcome message on user change
          eventBus.on('userChanged', (newUser ) => {
            welcome.textContent = newUser  ? `Welcome, ${newUser .name}. Here are your bookings:` : 'Please log in to see bookings.';
          });
        },

        BookingForm: function(container) {
          container.innerHTML = '';
          const user = sharedState.getUser ();

          const title = document.createElement('h2');
          title.textContent = 'Booking App - Booking Form';

          if (!user) {
            const msg = document.createElement('p');
            msg.textContent = 'Please log in to make a booking.';
            container.appendChild(title);
            container.appendChild(msg);
            return;
          }

          const form = document.createElement('form');

          const facilityGroup = document.createElement('div');
          facilityGroup.className = 'mb-3';
          const facilityLabel = document.createElement('label');
          facilityLabel.className = 'form-label';
          facilityLabel.textContent = 'Facility';
          const facilityInput = document.createElement('input');
          facilityInput.type = 'text';
          facilityInput.className = 'form-control';
          facilityInput.placeholder = 'Enter facility name';
          facilityGroup.appendChild(facilityLabel);
          facilityGroup.appendChild(facilityInput);

          const dateGroup = document.createElement('div');
          dateGroup.className = 'mb-3';
          const dateLabel = document.createElement('label');
          dateLabel.className = 'form-label';
          dateLabel.textContent = 'Date';
          const dateInput = document.createElement('input');
          dateInput.type = 'date';
          dateInput.className = 'form-control';
          dateGroup.appendChild(dateLabel);
          dateGroup.appendChild(dateInput);

          const submitBtn = document.createElement('button');
          submitBtn.type = 'submit';
          submitBtn.className = 'btn btn-primary';
          submitBtn.textContent = 'Book';

          form.appendChild(facilityGroup);
          form.appendChild(dateGroup);
          form.appendChild(submitBtn);

          form.onsubmit = (e) => {
            e.preventDefault();
            if (!facilityInput.value || !dateInput.value) {
              alert('Please fill in all fields.');
              return;
            }
            alert(`Booking submitted for ${facilityInput.value} on ${dateInput.value}`);
            form.reset();
          };

          container.appendChild(title);
          container.appendChild(form);
        }
      }
    };

    // Error Boundary simulation
    function renderWithErrorBoundary(renderFn, container, fallbackMessage) {
      try {
        renderFn(container);
        fallbackDiv.classList.add('d-none');
      } catch (e) {
        console.error('Error loading module:', e);
        fallbackDiv.textContent = fallbackMessage;
        fallbackDiv.classList.remove('d-none');
        container.innerHTML = '';
      }
    }

    // Navigation and routing simulation
    const nav = document.getElementById('nav');
    const appContainer = document.getElementById('app-container');
    const fallbackDiv = document.getElementById('fallback');

    // Current loaded module and component
    let currentModule = null;
    let currentComponent = null;

    // Build nav dynamically from config
    function buildNav() {
      nav.innerHTML = '';
      Object.entries(config.remotes).forEach(([moduleName, moduleInfo]) => {
        moduleInfo.exposes.forEach(componentName => {
          const li = document.createElement('li');
          li.className = 'nav-item';

          const a = document.createElement('a');
          a.className = 'nav-link';
          a.textContent = `${moduleName} - ${componentName}`;
          a.href = '#';
          a.onclick = (e) => {
            e.preventDefault();
            loadModuleComponent(moduleName, componentName);
            setActiveNav(a);
          };

          li.appendChild(a);
          nav.appendChild(li);
        });
      });
    }

    // Set active nav link styling
    function setActiveNav(activeLink) {
      Array.from(nav.querySelectorAll('a')).forEach(a => {
        a.classList.remove('active');
      });
      activeLink.classList.add('active');
    }

    // Load module component dynamically
    function loadModuleComponent(moduleName, componentName) {
      currentModule = moduleName;
      currentComponent = componentName;

      const module = microFrontends[moduleName];
      if (!module) {
        fallbackDiv.textContent = `${moduleName} module is currently unavailable.`;
        fallbackDiv.classList.remove('d-none');
        appContainer.innerHTML = '';
        return;
      }

      const component = module[componentName];
      if (!component) {
        fallbackDiv.textContent = `${componentName} component is currently unavailable in ${moduleName}.`;
        fallbackDiv.classList.remove('d-none');
        appContainer.innerHTML = '';
        return;
      }

      renderWithErrorBoundary(() => component(appContainer), appContainer, `${componentName} component failed to load.`);
    }

    // Initialize app
    function init() {
      buildNav();

      // Load first module/component by default
      const firstModule = Object.keys(config.remotes)[0];
      const firstComponent = config.remotes[firstModule].exposes[0];
      if (firstModule && firstComponent) {
        loadModuleComponent(firstModule, firstComponent);
        // Set active nav link
        const firstLink = nav.querySelector('a');
        if (firstLink) firstLink.classList.add('active');
      }
    }

    init();

    // Bonus: Dynamically add a new module at runtime (simulate adding without rebuild)
    /*
    setTimeout(() => {
      config.remotes.reportingApp = {
        name: 'reportingApp',
        url: 'reportingApp',
        exposes: ['ReportDashboard']
      };

      microFrontends.reportingApp = {
        ReportDashboard: function(container) {
          container.innerHTML = '<h2>Reporting App - Dashboard</h2><p>Analytics and charts here.</p>';
        }
      };

      buildNav();
      alert('New module "reportingApp" added dynamically! Check navigation.');
    }, 5000);
    */