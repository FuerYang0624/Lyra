package io.github.fueryang0624.attune;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.os.Build;

import java.util.ArrayList;
import java.util.List;

/** Switch only our launcher aliases, never the activity used by the audio notification. */
final class LauncherIcons {
    private LauncherIcons() {}

    @SuppressWarnings("deprecation")
    static synchronized boolean apply(Context context, String id) throws PackageManager.NameNotFoundException {
        PackageManager manager = context.getPackageManager();
        String pkg = context.getPackageName();
        String prefix = pkg + ".Launcher.";
        List<ComponentName> old = new ArrayList<>();
        ComponentName target = null;
        boolean enabled = false;
        // Include disabled entries so only icons actually shipped in this build
        // can be selected. Keep the name stable across updates and catalogue reorders.
        ActivityInfo[] entries = manager.getPackageInfo(pkg, PackageManager.GET_ACTIVITIES
                | PackageManager.MATCH_DISABLED_COMPONENTS).activities;
        for (ActivityInfo entry : entries) {
            if (!entry.name.startsWith(prefix) || !(pkg + ".MainActivity").equals(entry.targetActivity)) continue;
            ComponentName component = new ComponentName(pkg, entry.name);
            int state = manager.getComponentEnabledSetting(component);
            boolean active = state == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT
                    ? entry.enabled : state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
            if (entry.name.equals(prefix + id)) {
                target = component;
                enabled = active;
            } else if (active) old.add(component);
        }
        if (target == null) throw new IllegalArgumentException("Unknown launcher icon");
        if (enabled && old.isEmpty()) return false;
        if (Build.VERSION.SDK_INT >= 33) {
            applyTogether(manager, target, old);
        } else {
            // On older systems always expose the new entry before retiring the
            // old one. A startup retry also cleans up an interrupted transition.
            if (!enabled) manager.setComponentEnabledSetting(target, PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                    PackageManager.DONT_KILL_APP);
            for (ComponentName other : old) {
                manager.setComponentEnabledSetting(other, PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                        PackageManager.DONT_KILL_APP);
            }
        }
        return true;
    }

    @android.annotation.TargetApi(33)
    private static void applyTogether(PackageManager manager, ComponentName target, List<ComponentName> old) {
        List<PackageManager.ComponentEnabledSetting> changes = new ArrayList<>();
        changes.add(new PackageManager.ComponentEnabledSetting(target, PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                PackageManager.DONT_KILL_APP));
        for (ComponentName other : old) {
            changes.add(new PackageManager.ComponentEnabledSetting(other, PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP));
        }
        manager.setComponentEnabledSettings(changes);
    }
}
